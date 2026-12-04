import pymupdf, io, sys
from PIL import Image
d = pymupdf.open(sys.argv[1])
done = set()
for page in d:
    for img in page.get_images(full=True):
        xref = img[0]
        if xref in done or img[2] < 1000:
            continue
        done.add(xref)
        pix = pymupdf.Pixmap(d, xref)
        if pix.alpha:
            pix = pymupdf.Pixmap(pix, 0)
        im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('L')
        im = im.resize((int(im.width * 0.75), int(im.height * 0.75)), Image.LANCZOS)
        buf = io.BytesIO(); im.save(buf, 'JPEG', quality=68, optimize=True)
        page.replace_image(xref, stream=buf.getvalue())
        print('image', xref, '->', len(buf.getvalue()) // 1024, 'KB')
d.save(sys.argv[2], garbage=4, deflate=True)
