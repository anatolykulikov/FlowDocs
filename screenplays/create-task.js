const { 
  clickById,
  clickByClassName,
  takeScreenshot,
  loadPage,
  createClipWithPadding
} = require('../utils/puppeteer');
const { getModalWindow } = require('../actions/getModalWindow');
const Reporter = require('../utils/reporter');


/**
 * Сценарий создания новой задачи
 * @param {Page} page - страница для тестирования
 * @param {string} reportName - название отчета
 */
async function createTask(page, reportName) {

  const reporter = new Reporter({ imgDir: reportName });
  reporter.clear();
  reporter.addHeader('Создание новой задачи', 1);

  try {
    // Шаг 1
    console.log('Шаг 1: Открыть страницу');
    reporter.addParagraph(`Шаг 1: Открываем главную страницу приложения по адресу ${reporter.createLink('https://anatolykulikov.ru/app/tasker/')}`);

    await loadPage(page, 'https://anatolykulikov.ru/app/tasker/');
    await new Promise(resolve => setTimeout(resolve, 1000));
    await takeScreenshot(page, 'initial-page.png', { dir: reportName });
    reporter.addImage('initial-page.png');

    // Шаг 2
    console.log('Шаг 2: Нажать на кнопку добавления задачи');
    reporter.addParagraph('Шаг 2: Нажать на кнопку добавления задачи');
    await clickById(page, 'addtask');

    // Шаг 3
    console.log('Шаг 3: Получить модальное окно');
    reporter.addParagraph('Шаг 3: Откроется диалоговое окно добавления новой задачи');
    const modalCreate = await getModalWindow(page, 'dialog');
    if (!modalCreate) {
      throw new Error('Модальное окно не найдено');
    }

    // Создаем скриншот модального окна
    console.log('Создаем скриншот модального окна')
    const { position } = modalCreate;
    await takeScreenshot(page, 'modal-window.png', {clip: createClipWithPadding(position), dir: reportName});
    reporter.addImage('modal-window.png', 'Окно добавления новой задачи по-умолчанию не заполнено');

    // Шаг 4
    console.log('Шаг 4: Заполнить поле имени задачи');
    reporter.addParagraph('Шаг 4: в появившемся окне обязательно необходимо заполнить название задачи');
    const taskName = `Новая задача ${new Date().getTime()}`;
    modalCreate.setInput('name', taskName);

    reporter.addParagraph('Поле "Краткое описание задачи" является необязательным и его можно оставить');

    // Создаем скриншот заполненной формы
    console.log('Создаем скриншот заполненной формы')
    await takeScreenshot(page, 'modal-window-fulled.png', {clip: createClipWithPadding(position), dir: reportName});
    reporter.addImage('modal-window-fulled.png', 'Заполненная форма новой задачи, описание не указано');

    // Шаг 5
    console.log('Шаг 5: Нажать на кнопку добавления')
    reporter.addParagraph('После заполнения всех полей нажмите на кнопку "Добавить"');
    await clickByClassName(page, 'add');

    // Шаг 6
    console.log('Шаг 6: Подождать и сделать финальный скриншот');
    await new Promise(resolve => setTimeout(resolve, 200));
    
    reporter.addParagraph('Созданная задача появилась в столбике "План" на главной странице приложения');
    await takeScreenshot(page, 'after-create.png', { dir: reportName });
    reporter.addImage('after-create.png', `Созданная ${taskName}`);

    console.log('Сценарий создания задачи успешно выполнен!');
    reporter.save('create-task');

  } catch (error) {
    console.error('Ошибка в сценарии создания задачи:', error.message);
    throw error;
  }
}

module.exports = { createTask };
