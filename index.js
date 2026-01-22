const { 
  launchBrowser, 
  closeBrowser,
} = require('./utils/puppeteer');
const Reporter = require('./utils/reporter');
const { createStyles } = require('./utils/styles');
const { createTask } = require('./screenplays/create-task');

(async function main() {
  console.log('Запускаю сценарии проверки')
  const reporter = new Reporter();
  reporter.clear();
  reporter.addHeader('Tasker.app', 1);
  reporter.addParagraph('Руководство пользователя')

  try {
    const { browser, page } = await launchBrowser();
    
    reporter.addHeader('Оглавление')

    // Создание новой задачи
    console.group('\nСценарий создания новой задачи');
    await createTask(page, 'create-task');
    reporter.addLink('create-task.html', 'Создание новой задачи')
    console.groupEnd();

    console.log('\nФормируем отчёт')
    reporter.save('index')
    createStyles('results');
    await closeBrowser(browser);
  } catch (error) {
    console.error('Произошла ошибка:', error.message);
    process.exit(1);
  }
})();
