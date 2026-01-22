const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

/**
 * Инициализирует браузер
 * @param {boolean} headless
 * @param {boolean} headless
 * @param {boolean} headless
 * @returns {Object}
 */
async function launchBrowser(
  headless = true,
  viewport = { width: 1366, height: 720 },
  ignoreHTTPSErrors = false
) {
  const browser = await puppeteer.launch({
    headless: headless,
    defaultViewport: viewport,
    ignoreHTTPSErrors: ignoreHTTPSErrors
  });
  const page = await browser.newPage();
  return { browser, page };
}

/**
 * Закрыть браузер
 * @param {Object} browser 
 */
async function closeBrowser(browser) {
  await browser.close();
}


/**
 * Открыть страницу
 * @param {string} page 
 * @param {string} url 
 * @param {object} options
 */
async function loadPage(page, url, options = {}) {
  await page.goto(url, {
    waitUntil: options.waitUntil ?? 'networkidle2',
    timeout: options.timeout ?? 30000
  });
}


/**
 * Делает скриншот с возможностью задания области
 * @param {Page} page — экземпляр страницы Puppeteer
 * @param {string} filename — имя файла для сохранения
 * @param {Object} options — настройки скриншота
 */
async function takeScreenshot(page, filename, options = {}) {
  // Базовый путь
  let basePath = 'results/img';
  
  // Если указан дополнительный каталог, добавляем его
  if (options.dir) {
    basePath = path.join(basePath, options.dir);
  }

  // Формируем полный путь
  const dirPath = path.join(basePath);
  const fullPath = path.join(dirPath, filename);

  // Проверяем существование директории и создаем, если её нет
  if (!fs.existsSync(dirPath)) {
    try {
      await fs.promises.mkdir(dirPath, { recursive: true });
    } catch (mkdirError) {
      console.error('Ошибка создания директории:', mkdirError.message);
      throw new Error('Не удалось создать директорию для сохранения скриншотов');
    }
  }

  const screenshotOptions = {
    path: fullPath,
    fullPage: options.fullPage ?? false,
  };

  // Проверяем корректность clip
  if (options.clip) {
    const { x, y, width, height } = options.clip;
    if (x >= 0 && y >= 0 && width > 0 && height > 0) {
      screenshotOptions.clip = {
        x: Math.round(x),
        y: Math.round(y),
        width: Math.round(width),
        height: Math.round(height)
      };
    } else {
      console.warn('Некорректные параметры clip, будет сделан полный скриншот');
    }
  }

  try {
    await page.screenshot(screenshotOptions);
  } catch (error) {
    console.error('Ошибка при сохранении скриншота:', error.message);
    throw error;
  }
}


/**
 * Нажатие на элемент по ID
 * @param {import('puppeteer').Page} page — экземпляр страницы Puppeteer
 * @param {string} elementId — ID элемента
 * @param {number} timeout — время ожидания в мс (по умолчанию 5000)
 * @returns {Promise<boolean>} — true при успехе, false при ошибке
 */
async function clickById(page, elementId, timeout = 5000) {
  try {
    await page.waitForSelector(`#${elementId}`, { timeout });
    await page.click(`#${elementId}`);
    return true;
  } catch (error) {
    console.warn(`clickById: элемент #${elementId} не найден или не кликаем`, error.message);
    return false;
  }
}

/**
 * Нажатие на элемент по классу
 * @param {import('puppeteer').Page} page — экземпляр страницы Puppeteer
 * @param {string} className — название класса элемента
 * @param {number} timeout — время ожидания в мс (по умолчанию 5000)
 * @returns {Promise<boolean>} — true при успехе, false при ошибке
 */
async function clickByClassName(page, className, timeout = 5000) {
  try {
    await page.waitForSelector(`.${className}`, { timeout });
    await page.click(`.${className}`);
    return true;
  } catch (error) {
    console.warn(`clickByClassName: элемент с классом .${className} не найден или не кликаем`, error.message);
    return false;
  }
}

/**
 * Заполнение поля ввода по ID
 * @param {import('puppeteer').Page} page — экземпляр страницы Puppeteer
 * @param {string} elementId — ID поля
 * @param {string} value — текст для ввода
 * @param {number} timeout — время ожидания в мс (по умолчанию 5000)
 * @returns {Promise<boolean>} — true при успехе, false при ошибке
 */
async function fillFieldById(page, elementId, value, timeout = 5000) {
  try {
    await page.waitForSelector(`#${elementId}`, { timeout });
    await page.type(`#${elementId}`, value);
    return true;
  } catch (error) {
    console.warn(`fillFieldById: поле #${elementId} не найдено`, error.message);
    return false;
  }
}

/**
 * Получение позиции и размеров элемента (x, y, width, height) относительно viewport
 * @param {import('puppeteer').Page} page — экземпляр страницы Puppeteer
 * @param {string} elementId — ID элемента
 * @param {number} timeout — время ожидания в мс (по умолчанию 5000)
 * @returns {Promise<{x: number, y: number, width: number, height: number} | null>} — координаты и размеры или null при ошибке
 */
async function getElementPosition(page, elementId, timeout = 5000) {
  try {
    await page.waitForSelector(`#${elementId}`, { timeout });
    const element = await page.$(`#${elementId}`);
    const boundingBox = await element.boundingBox();
    return {
      x: boundingBox.x,
      y: boundingBox.y,
      width: boundingBox.width,
      height: boundingBox.height
    };
  } catch (error) {
    console.warn(`getElementPosition: элемент #${elementId} не найден`, error.message);
    return null;
  }
}

/**
 * Получение ID элемента по названию класса (первый совпадающий элемент)
 * @param {import('puppeteer').Page} page — экземпляр страницы Puppeteer
 * @param {string} className — название класса
 * @param {number} timeout — время ожидания в мс (по умолчанию 5000)
 * @returns {Promise<string | null>} — ID элемента или null при ошибке/отсутствии
 */
async function getIdByClassName(page, className, timeout = 5000) {
  try {
    await page.waitForSelector(`.${className}`, { timeout });
    const element = await page.$(`.${className}`);
    const id = await element.evaluate(el => el.id);
    return id || null;
  } catch (error) {
    console.warn(`getIdByClassName: элемент с классом .${className} не найден`, error.message);
    return null;
  }
}

/**
 * Добавление отступов к области (x, y, width, height)
 * @param {Object} area — исходный объект с координатами и размерами { x, y, width, height }
 * @param {number} padding — отступ в пикселях (по умолчанию 20)
 * @returns {Object} — новый объект { x, y, width, height } с отступами
 */
function createClipWithPadding(area, padding = 20) {
  return {
    x: area.x - padding,
    y: area.y - padding,
    width: area.width + padding * 2,
    height: area.height + padding * 2
  };
}


// Экспорт всех функций
module.exports = {
  launchBrowser,
  closeBrowser,
  loadPage,
  takeScreenshot,
  clickById,
  clickByClassName,
  fillFieldById,
  getElementPosition,
  getIdByClassName,
  createClipWithPadding
};
