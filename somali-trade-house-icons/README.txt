Somali Trade House icons

png/       transparent icons, 16 to 1024 px
white-bg/  icons on a white background
favicon/   favicon.ico and small PNGs
web/       Apple touch icon, Android icons, site.webmanifest
maskable/  Android adaptive (maskable) icons

For a website, copy the files from favicon/, web/ and maskable/ into the public/ root, then add:

<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
