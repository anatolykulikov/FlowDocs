const { 
  fillFieldById,
  takeScreenshot,
  createClipWithPadding
} = require('../utils/puppeteer');



/**
 * Получает модальное окно
 * @param {import('puppeteer').Page} page — экземпляр страницы Puppeteer
 * @param {string} className — название класса целевого элемента
 * @param {number} timeout — время ожидания в мс (по умолчанию 5000)
 * @returns {Promise<{id: string, position: {x, y, width, height}} | null>}
 */
async function getModalWindow(page, className, timeout = 5000) {
  try {

    // Ждем появления элемента с указанным классом
    await page.waitForSelector(`.${className}`, { timeout });

    // Получаем позицию элемента и ID родителя
    const result = await page.evaluate((selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;

      // Получаем родительский элемент
      const parent = element.parentElement;

      // Получаем позицию текущего элемента
      const { x, y, width, height } = element.getBoundingClientRect();

      return {
        id: parent.id,
        position: { x, y, width, height }
      };
    }, `.${className}`);

    // Добавляем методы к результату
    const modal = {
      ...result,
      async setInput(input, text) {
        await fillFieldById(page, `${result.id}-${input}`, text);
      }
    };

    if (!result) {
      throw new Error('Не удалось получить информацию об элементе');
    }

    return modal;
  } catch (error) {
    console.warn(`getModalWindow: ошибка получения данных`, error.message);
    return null;
  }
}

module.exports = {
  getModalWindow
};
