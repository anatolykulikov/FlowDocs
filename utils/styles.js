const fs = require('fs').promises;
const path = require('path');

/**
 * Создает файл стилей CSS в указанной директории
 */
async function createStyles() {
  const styles = `
    * {
      box-sizing: border-box;
    }

    /* Общие стили */
    body {
      margin: 0;
    }

    /* Контейнер отчета */
    .report {
      width: 100%;
      max-width: 760px;
      margin: 0 auto;
      padding: 20px;
      background: #f9f9f9;
    }

    /* Заголовки */
    h1 {
      padding: 0 0 .25rem;
      margin: 0 0 1.25rem;
      border-bottom: 2px solid #ddd;
    }

    h2 {
      margin: 2rem 0 0.75rem;
    }


    /* Изображения */
    .report-image {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 20px 0;
    }

    /* Стили для изображений с описанием */
    .image-with-desc {
      margin: 0 auto;
      padding: 15px;
      background: #fff;
      border: 1px solid #eee;
      border-radius: 5px;
    }

    .image-with-desc img {
      margin: 0 auto;
    }

    .image-description {
      margin-top: 10px;
      color: #666;
    }
  `;

  try {    
    const stylesPath = path.join('results', 'styles.css');
    await fs.writeFile(stylesPath, styles.trim());
  } catch (error) {
    console.error('Ошибка при создании файла стилей:', error.message);
  }
}

module.exports = { createStyles };