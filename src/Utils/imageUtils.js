export function drawBannerAndWatermark(ctx, fotoTemplate, prefix, bannerY, canvas) {
    // Disegna il banner
    ctx.fillStyle = fotoTemplate[prefix + '_background_color'];
    ctx.globalAlpha = fotoTemplate[prefix + '_background_transparent'];
    ctx.fillRect(0, bannerY, canvas.width, fotoTemplate[prefix + '_height']);
    ctx.globalAlpha = 1;

    // Verifica se la posizione del watermark è centrata
    const isCenterPosition = ['CenterTop', 'CenterBottom'].includes(fotoTemplate[prefix + '_watermark_position']);

    // Calcola la dimensione del watermark in base alla larghezza
    const watermarkWidth = isCenterPosition ? fotoTemplate.watermark_center_size : fotoTemplate.general_watermark_size;
    const watermarkHeight = (watermarkWidth / fotoTemplate[prefix + '_watermark_img'].width) * fotoTemplate[prefix + '_watermark_img'].height;

    // Calcola la posizione del watermark
    const watermarkX = getWatermarkXPosition(fotoTemplate[prefix + '_watermark_position'], canvas.width, watermarkWidth);

    // Centra il watermark verticalmente all'interno del banner
    let watermarkY = bannerY + (fotoTemplate[prefix + '_height'] - watermarkHeight) / 2;

    // Aggiungi margine se il watermark è centrato
    if (isCenterPosition) {
        watermarkY += fotoTemplate.margin_center_watermark;
    }

    // Disegna il watermark
    ctx.drawImage(fotoTemplate[prefix + '_watermark_img'], watermarkX, watermarkY, watermarkWidth, watermarkHeight);
}

function getWatermarkXPosition(position, canvasWidth, watermarkWidth) {
    switch (position) {
        case 'BottomLeft':
        case 'TopLeft':
            return 20;
        case 'BottomRight':
        case 'TopRight':
            return canvasWidth - watermarkWidth - 20;
        case 'CenterBottom':
        case 'CenterTop':
            return (canvasWidth - watermarkWidth) / 2;
        default:
            return 20;
    }
}