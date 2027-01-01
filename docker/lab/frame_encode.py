"""Encode a camera frame (numpy RGB array) as a data: URI for the Live Robot view.

Tries Pillow first (small JPEGs) since picamera2 setups usually have it; falls
back to a tiny stdlib-only PNG encoder so this never needs a new pip install.
"""

import base64
import struct
import zlib


def _downsample(frame, max_w=160):
    h, w = frame.shape[0], frame.shape[1]
    if w <= max_w:
        return frame
    step = max(1, w // max_w)
    return frame[::step, ::step]


def _png_bytes(frame):
    frame = frame[..., :3]
    h, w = frame.shape[0], frame.shape[1]
    raw = bytearray()
    for y in range(h):
        raw.append(0)  # filter type 0 (none) for this scanline
        raw.extend(frame[y].astype("uint8").tobytes())
    compressed = zlib.compress(bytes(raw), 6)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data))

    sig = b"\x89PNG\r\n\x1a\n"
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)  # 8-bit RGB, no interlace
    return sig + chunk(b"IHDR", ihdr) + chunk(b"IDAT", compressed) + chunk(b"IEND", b"")


def encode_frame(frame):
    """frame: an HxWx3 uint8 RGB numpy array. Returns a data: URI string."""
    frame = _downsample(frame)
    try:
        import io

        from PIL import Image

        buf = io.BytesIO()
        Image.fromarray(frame[..., :3].astype("uint8"), "RGB").save(buf, format="JPEG", quality=55)
        return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    except Exception:
        return "data:image/png;base64," + base64.b64encode(_png_bytes(frame)).decode()
