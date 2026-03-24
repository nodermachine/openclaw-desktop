#!/usr/bin/env python3
"""Generate a lobster app icon using Pillow."""
from PIL import Image, ImageDraw, ImageFont
import os, subprocess, struct

SIZE = 1024
OUT_DIR = os.path.join(os.path.dirname(__file__), '..', 'build')
RES_DIR = os.path.join(os.path.dirname(__file__), '..', 'resources')

def draw_lobster(size=SIZE):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    s = size  # alias

    # Background: rounded square with gradient-like solid color
    margin = int(s * 0.08)
    radius = int(s * 0.22)
    # Dark navy background
    d.rounded_rectangle(
        [margin, margin, s - margin, s - margin],
        radius=radius,
        fill=(15, 23, 42, 255)
    )

    # Inner glow circle
    cx, cy = s // 2, s // 2
    glow_r = int(s * 0.32)
    d.ellipse(
        [cx - glow_r, cy - glow_r, cx + glow_r, cy + glow_r],
        fill=(30, 58, 95, 180)
    )

    # --- Draw stylized lobster ---
    # Body (main ellipse)
    body_cx, body_cy = cx, cy + int(s * 0.05)
    body_w, body_h = int(s * 0.14), int(s * 0.22)
    body_color = (239, 68, 68, 255)  # red-500
    body_highlight = (248, 113, 113, 255)  # red-400

    # Tail segments
    tail_y = body_cy + body_h
    for i in range(4):
        tw = int(body_w * (1 - i * 0.15))
        th = int(s * 0.035)
        ty = tail_y + i * int(th * 0.85)
        shade = max(0, 239 - i * 20)
        d.ellipse(
            [body_cx - tw, ty, body_cx + tw, ty + th],
            fill=(shade, 50, 50, 255)
        )
    # Tail fan
    fan_y = tail_y + int(s * 0.12)
    fan_w = int(s * 0.12)
    fan_h = int(s * 0.06)
    d.ellipse([body_cx - fan_w, fan_y, body_cx, fan_y + fan_h], fill=(220, 50, 50, 255))
    d.ellipse([body_cx, fan_y, body_cx + fan_w, fan_y + fan_h], fill=(220, 50, 50, 255))
    d.ellipse([body_cx - int(fan_w*0.6), fan_y + int(fan_h*0.3), body_cx + int(fan_w*0.6), fan_y + fan_h + int(fan_h*0.3)], fill=(200, 45, 45, 255))

    # Main body
    d.ellipse(
        [body_cx - body_w, body_cy - body_h, body_cx + body_w, body_cy + body_h],
        fill=body_color
    )
    # Body highlight
    d.ellipse(
        [body_cx - int(body_w*0.6), body_cy - int(body_h*0.7),
         body_cx + int(body_w*0.3), body_cy + int(body_h*0.3)],
        fill=body_highlight
    )

    # Head
    head_r = int(s * 0.09)
    head_cy = body_cy - body_h - int(head_r * 0.5)
    d.ellipse(
        [body_cx - head_r, head_cy - head_r, body_cx + head_r, head_cy + head_r],
        fill=body_color
    )
    # Head highlight
    d.ellipse(
        [body_cx - int(head_r*0.5), head_cy - int(head_r*0.7),
         body_cx + int(head_r*0.3), head_cy],
        fill=body_highlight
    )

    # Eyes
    eye_r = int(s * 0.02)
    eye_offset_x = int(head_r * 0.45)
    eye_y = head_cy - int(head_r * 0.15)
    for ex in [body_cx - eye_offset_x, body_cx + eye_offset_x]:
        d.ellipse([ex - eye_r, eye_y - eye_r, ex + eye_r, eye_y + eye_r], fill=(255, 255, 255, 255))
        d.ellipse([ex - eye_r//2, eye_y - eye_r//2, ex + eye_r//2, eye_y + eye_r//2], fill=(15, 23, 42, 255))

    # Antennae
    ant_start_y = head_cy - head_r
    line_w = max(2, int(s * 0.006))
    ant_color = (248, 113, 113, 255)
    # Left antenna
    points_l = [(body_cx - int(head_r*0.3), ant_start_y),
                (body_cx - int(s*0.15), ant_start_y - int(s*0.12)),
                (body_cx - int(s*0.18), ant_start_y - int(s*0.18))]
    for i in range(len(points_l)-1):
        d.line([points_l[i], points_l[i+1]], fill=ant_color, width=line_w)
    # Right antenna
    points_r = [(body_cx + int(head_r*0.3), ant_start_y),
                (body_cx + int(s*0.15), ant_start_y - int(s*0.12)),
                (body_cx + int(s*0.18), ant_start_y - int(s*0.18))]
    for i in range(len(points_r)-1):
        d.line([points_r[i], points_r[i+1]], fill=ant_color, width=line_w)

    # Claws (large pincers)
    claw_color = (239, 68, 68, 255)
    claw_highlight = (252, 129, 129, 255)

    for side in [-1, 1]:
        # Upper arm
        arm_x = body_cx + side * int(s * 0.12)
        arm_y = body_cy - int(body_h * 0.5)
        arm_end_x = body_cx + side * int(s * 0.25)
        arm_end_y = body_cy - int(body_h * 0.9)
        d.line([(arm_x, arm_y), (arm_end_x, arm_end_y)], fill=claw_color, width=int(s*0.025))

        # Claw (pincer) - two ovals forming a V
        pincer_x = arm_end_x
        pincer_y = arm_end_y
        pincer_len = int(s * 0.09)
        pincer_w = int(s * 0.035)

        # Upper pincer
        p1 = [pincer_x + side * int(pincer_len*0.3) - pincer_w,
              pincer_y - pincer_len,
              pincer_x + side * int(pincer_len*0.3) + pincer_w,
              pincer_y - int(pincer_len*0.2)]
        d.ellipse(p1, fill=claw_color)
        # Lower pincer
        p2 = [pincer_x + side * int(pincer_len*0.5) - pincer_w,
              pincer_y - int(pincer_len*0.7),
              pincer_x + side * int(pincer_len*0.5) + pincer_w,
              pincer_y + int(pincer_len*0.1)]
        d.ellipse(p2, fill=claw_highlight)

    # Legs (3 pairs)
    leg_color = (220, 60, 60, 255)
    leg_w = max(2, int(s * 0.008))
    for i in range(3):
        ly = body_cy + int(body_h * (-0.2 + i * 0.35))
        for side in [-1, 1]:
            lx1 = body_cx + side * body_w
            lx2 = body_cx + side * int(body_w + s * 0.07)
            ly2 = ly + int(s * 0.04)
            d.line([(lx1, ly), (lx2, ly2)], fill=leg_color, width=leg_w)
            # Lower leg segment
            lx3 = lx2 + side * int(s * 0.02)
            ly3 = ly2 + int(s * 0.04)
            d.line([(lx2, ly2), (lx3, ly3)], fill=leg_color, width=leg_w)

    return img


def create_ico(src_png, out_path):
    """Create .ico from PNG using Pillow."""
    img = Image.open(src_png)
    sizes = [16, 24, 32, 48, 64, 128, 256]
    icons = []
    for sz in sizes:
        icons.append(img.resize((sz, sz), Image.LANCZOS))
    icons[0].save(out_path, format='ICO', sizes=[(i.width, i.height) for i in icons], append_images=icons[1:])


def create_icns(src_png, out_path):
    """Create .icns using macOS iconutil."""
    iconset_dir = out_path.replace('.icns', '.iconset')
    os.makedirs(iconset_dir, exist_ok=True)

    img = Image.open(src_png)
    # Required sizes for .icns
    icon_sizes = [
        ('icon_16x16.png', 16),
        ('icon_16x16@2x.png', 32),
        ('icon_32x32.png', 32),
        ('icon_32x32@2x.png', 64),
        ('icon_128x128.png', 128),
        ('icon_128x128@2x.png', 256),
        ('icon_256x256.png', 256),
        ('icon_256x256@2x.png', 512),
        ('icon_512x512.png', 512),
        ('icon_512x512@2x.png', 1024),
    ]
    for name, sz in icon_sizes:
        resized = img.resize((sz, sz), Image.LANCZOS)
        resized.save(os.path.join(iconset_dir, name))

    subprocess.run(['iconutil', '-c', 'icns', iconset_dir, '-o', out_path], check=True)
    # Cleanup iconset
    import shutil
    shutil.rmtree(iconset_dir)


if __name__ == '__main__':
    print('Generating lobster icon...')
    icon = draw_lobster(SIZE)

    # Save source PNG
    src_png = os.path.join(OUT_DIR, 'icon.png')
    icon.save(src_png, 'PNG')
    print(f'  -> {src_png}')

    # Resources icon
    res_png = os.path.join(RES_DIR, 'icon.png')
    icon.save(res_png, 'PNG')
    print(f'  -> {res_png}')

    # ICO
    ico_path = os.path.join(OUT_DIR, 'icon.ico')
    create_ico(src_png, ico_path)
    print(f'  -> {ico_path}')

    # ICNS
    icns_path = os.path.join(OUT_DIR, 'icon.icns')
    create_icns(src_png, icns_path)
    print(f'  -> {icns_path}')

    print('Done! Lobster icon generated.')
