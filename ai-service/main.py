from io import BytesIO
import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from PIL import Image
from rembg import new_session, remove

app = FastAPI(title="DailyToolStation AI Background Removal Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load lightweight u2netp model once at startup
MODEL_NAME = "u2netp"
SESSION = new_session(MODEL_NAME)


@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_NAME, "ready": SESSION is not None}


@app.post("/remove-bg")
async def remove_bg(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Invalid image file.")

    raw = await file.read()
    if len(raw) == 0:
        raise HTTPException(status_code=400, detail="Empty file.")

    try:
        img = Image.open(BytesIO(raw)).convert("RGBA")
    except Exception:
        raise HTTPException(status_code=400, detail="Could not decode image.")

    # Downscale oversized inputs to max 1600px for fast inference
    max_dim = 1600
    if max(img.width, img.height) > max_dim:
        img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)

    output = remove(img, session=SESSION)
    buf = BytesIO()
    output.save(buf, format="PNG")
    return Response(content=buf.getvalue(), media_type="image/png")


@app.post("/inpaint")
async def inpaint_image(
    image: UploadFile = File(...),
    mask: UploadFile = File(...),
):
    img_raw = await image.read()
    mask_raw = await mask.read()
    if not img_raw or not mask_raw:
        raise HTTPException(status_code=400, detail="Both image and mask are required.")

    img_arr = np.frombuffer(img_raw, np.uint8)
    mask_arr = np.frombuffer(mask_raw, np.uint8)

    img_bgr = cv2.imdecode(img_arr, cv2.IMREAD_COLOR)
    mask_gray = cv2.imdecode(mask_arr, cv2.IMREAD_GRAYSCALE)
    if img_bgr is None or mask_gray is None:
        raise HTTPException(status_code=400, detail="Could not decode image or mask.")

    if mask_gray.shape[:2] != img_bgr.shape[:2]:
        mask_gray = cv2.resize(mask_gray, (img_bgr.shape[1], img_bgr.shape[0]), interpolation=cv2.INTER_NEAREST)

    # Dilate mask slightly to cover anti-aliased object edges
    kernel = np.ones((5, 5), np.uint8)
    mask_bin = cv2.dilate((mask_gray > 20).astype(np.uint8) * 255, kernel, iterations=1)

    restored = cv2.inpaint(img_bgr, mask_bin, inpaintRadius=5, flags=cv2.INPAINT_TELEA)
    ok, encoded = cv2.imencode(".png", restored)
    if not ok:
        raise HTTPException(status_code=500, detail="Failed to encode restored image.")

    return Response(content=encoded.tobytes(), media_type="image/png")
