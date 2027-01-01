#!/bin/sh
# يبني نسخة التجربة في dist-preview
set -e
PREVIEW=1 npx vite build
cd dist-preview
rm -f sw.js manifest.webmanifest robots.txt assets/*.woff
sed -i 's#<link rel="manifest"[^>]*>##; s#<title>.*</title>#<title>تطبيق سور القرآن</title><meta name="claude:search" content="نسخة تجربة من تطبيق سور القرآن: سورة آل عمران مقسمة إلى مواضيع مع التفسير الميسر والمقاطع، ووقفات من أقوال العلماء، وصفحة للحفظ والتسميع، بالأزرق وبلاط الزليج.">#' index.html
