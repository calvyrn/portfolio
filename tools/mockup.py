#!/usr/bin/env python3
"""Place a desktop and a mobile screenshot into the laptop and phone photos used across the gallery.

Usage: python3 tools/mockup.py <desktop.png> <mobile.png> <out_dir>
Writes out_dir/mockup-laptop.jpg (1100x688) and out_dir/mockup-phone.jpg (560x743).
The device photos come from sites/dental-booking/screenshots; their screen areas are covered completely.
"""
import os, sys
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, 'sites', 'dental-booking', 'screenshots')
LAPTOP_SCREEN = np.float32([[195, 77], [912, 77], [909, 525], [198, 525]])
PHONE_BOX = (144, 50, 434, 692)  # x0, y0, x1, y1 of the lit screen
PHONE_RADIUS = 34


def laptop(shot, out):
    base = cv2.imread(os.path.join(BASE, 'mockup-laptop.jpg'))
    img = cv2.imread(shot)
    w, h = 1430, 893
    img = cv2.resize(img[: int(img.shape[1] * h / w)], (w, h), interpolation=cv2.INTER_AREA)
    src = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    m = cv2.getPerspectiveTransform(src, LAPTOP_SCREEN)
    warped = cv2.warpPerspective(img, m, (base.shape[1], base.shape[0]), flags=cv2.INTER_AREA)
    mask = cv2.warpPerspective(np.full((h, w), 255, np.uint8), m, (base.shape[1], base.shape[0]))
    mask3 = cv2.merge([mask] * 3).astype(np.float32) / 255
    outimg = (warped * mask3 + base * (1 - mask3)).astype(np.uint8)
    cv2.imwrite(out, outimg, [cv2.IMWRITE_JPEG_QUALITY, 88])


def phone(shot, out):
    base = cv2.imread(os.path.join(BASE, 'mockup-phone.jpg'))
    x0, y0, x1, y1 = PHONE_BOX
    sw, sh = x1 - x0, y1 - y0
    img = cv2.imread(shot)
    scale = sw / img.shape[1]
    img = cv2.resize(img, (sw, int(img.shape[0] * scale)), interpolation=cv2.INTER_AREA)[:sh]
    if img.shape[0] < sh:
        fill = [int(v) for v in np.median(img[-1], axis=0)]
        img = cv2.copyMakeBorder(img, 0, sh - img.shape[0], 0, 0, cv2.BORDER_CONSTANT, value=fill)
    mask = np.zeros((sh, sw), np.uint8)
    r = PHONE_RADIUS
    cv2.rectangle(mask, (r, 0), (sw - r, sh), 255, -1)
    cv2.rectangle(mask, (0, r), (sw, sh - r), 255, -1)
    for cx, cy in [(r, r), (sw - r, r), (r, sh - r), (sw - r, sh - r)]:
        cv2.circle(mask, (cx, cy), r, 255, -1, lineType=cv2.LINE_AA)
    region = base[y0:y1, x0:x1].copy()
    m = mask.astype(np.float32)[..., None] / 255
    base[y0:y1, x0:x1] = (img * m + region * (1 - m)).astype(np.uint8)
    # redraw the camera notch over the new screen
    big = np.zeros((base.shape[0] * 4, base.shape[1] * 4), np.uint8)
    nx0, nx1, ny1, nr = 222 * 4, 358 * 4, 72 * 4, 12 * 4
    cv2.rectangle(big, (nx0, 40 * 4), (nx1, ny1 - nr), 255, -1)
    cv2.rectangle(big, (nx0 + nr, 40 * 4), (nx1 - nr, ny1), 255, -1)
    cv2.circle(big, (nx0 + nr, ny1 - nr), nr, 255, -1)
    cv2.circle(big, (nx1 - nr, ny1 - nr), nr, 255, -1)
    nm = cv2.resize(big, (base.shape[1], base.shape[0]), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255
    base = (base * (1 - nm) + np.array([12, 12, 14], np.float32) * nm).astype(np.uint8)
    cv2.imwrite(out, base, [cv2.IMWRITE_JPEG_QUALITY, 88])


if __name__ == '__main__':
    desk, mob, out_dir = sys.argv[1:4]
    os.makedirs(out_dir, exist_ok=True)
    laptop(desk, os.path.join(out_dir, 'mockup-laptop.jpg'))
    phone(mob, os.path.join(out_dir, 'mockup-phone.jpg'))
    print('ok', out_dir)
