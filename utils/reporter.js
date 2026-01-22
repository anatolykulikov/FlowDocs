// utils/reporter.js
const fs = require('fs').promises;
const path = require('path');

class Reporter {
  constructor(options = {}) {
    this.elements = [];

    this.imagePath = options.imgDir ? `img/${options.imgDir}` : 'results/img';

    this.TYPES = {
      HEADER: 'header',
      PARAGRAPH: 'paragraph',
      LINK: 'link',
      IMAGE: 'image',
      LIST_ITEM: 'list-item',
      LIST_ITEM_IMAGE: 'list-item-image'
    };
  }

  // Создание элементов отчета
  addHeader(text, level = 2) {
    this.elements.push({
      type: this.TYPES.HEADER,
      level: level,
      text: text
    });
  }

  addParagraph(text) {
    this.elements.push({
      type: this.TYPES.PARAGRAPH,
      text
    });
  }

  addLink(url, text) {
    this.elements.push({
      type: this.TYPES.LINK,
      url,
      text
    });
  }

  addImage(image, description = '') {
    this.elements.push({
      type: this.TYPES.IMAGE,
      image: `${this.imagePath}/${image}`,
      description: description,
    });
  }

  createLink(url, text) {
    return `<a href="${url}" title="${text ?? ''}">${text ?? url}</a>`
  }


  // Генерация HTML
  generateHTML(reportName = 'test-report') {
    let html = `<!DOCTYPE html><html lang="ru">` +
      `<head>` + 
        `<meta charset="UTF-8">` + 
        `<meta name="viewport" content="width=device-width, initial-scale=1.0">` +
        `<link rel="stylesheet" href="./styles.css">` +
        `<title>${reportName}</title>` +
        `<style> body { font-family: Arial, sans-serif; } .report { padding: 20px; } .report-header { margin-bottom: 20px; } .report-image { max-width: 100%; height: auto; } </style>` +
      `</head>` + 
      `<body><div class="report">`;

    this.elements.forEach(element => {
      switch (element.type) {

        case this.TYPES.HEADER:
          html += `<h${element.level}>${element.text}</h${element.level}>`;
          break;
          
        case this.TYPES.PARAGRAPH:
          html += `<p>${element.text}</p>`;
          break;

        case this.TYPES.LINK:
          html += `<p>${this.createLink(element.url, element.text)}</p>`;
          break;
        
        case this.TYPES.IMAGE: {
            if(element.description === '') {
                html += `<img src="${element.image}" alt="${element.title}" class="report-image">`;
            } else {
                html +=
                    '<figure class="image-with-desc">' + 
                        `<img src="${element.image}" alt="${element.image}" class="report-image">` +
                        `<figcaption class="image-description">${element.description}</figcaption>` +
                    `</figure>`;
            }
            
            break;
        }
      }
    });

    html += `</div></body></html>`;

    return html;
  }

  // Сохранение отчета
  async save(reportName) {
    const filePath = path.join('results', reportName);
    
    try {
      await fs.mkdir('results', { recursive: true });
      const html = this.generateHTML(reportName);
      await fs.writeFile(`${filePath}.html`, html);
      console.log(`Отчет сохранен: ${filePath}`);
    } catch (error) {
      console.error('Ошибка при сохранении отчета:', error.message);
    }
  }

  // Очистка элементов для нового отчета
  clear() {
    this.elements = [];
  }
}

module.exports = Reporter;
