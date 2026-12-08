# Stick Me

Stick Me lets you put your photo on a 2D character and make it wave. It runs in the browser and does not upload or save your photo.

## Try it

1. Select **Add face**, choose a PNG, JPEG, or WebP image, and select **Continue**.
2. Adjust the scale and rotation, then select **Use this face**.
3. Select **Wave** to start the animation. Use **Pause** to freeze the pose or **Idle** to return to the starting pose.
4. Open **Change face** in the bottom bar to replace the photo or select **Reset character** to remove it and return to the default pose.

## Development

```sh
npm install
npm run dev
```

## Validation

```sh
npm run check
npm run build
```

To smoke-test the face controls at desktop and mobile widths, run `npm run preview` and `chromedriver` locally, then run:

```sh
python tests/face-controls.py http://127.0.0.1:4321 http://127.0.0.1:9515
```

## Structure

- `src/pages/`: Astro routes.
- `src/layouts/`: shared page layouts.
- `src/components/`: React and Astro components.
- `src/components/Character.tsx`: SVG character and GSAP wave animation.
- `src/styles/`: global styles.
- `src/assets/`: assets processed by Astro.
- `public/`: static files.
