import {cloneTemplate} from "../lib/utils.js";

/**
 * Инициализирует таблицу и вызывает коллбэк при любых изменениях и нажатиях на кнопки
 *
 * @param {Object} settings
 * @param {(action: HTMLButtonElement | undefined) => void} onAction
 * @returns {{container: Node, elements: *, render: render}}
 */
export function initTable(settings, onAction) {
    const {tableTemplate, rowTemplate, before, after} = settings;
    const root = cloneTemplate(tableTemplate);


    // @todo: #1.2 —  вывести дополнительные шаблоны до и после таблицы
    // шаблоны ДО таблицы (нужно вывести в обратном порядке)
    before.slice().reverse().forEach((subName) => {
        root[subName] = cloneTemplate(subName);
        root.container.prepend(root[subName].container);
    });

    // шаблоны ПОСЛЕ таблицы
    after.forEach((subName) => {
        root[subName] = cloneTemplate(subName);
        root.container.append(root[subName].container);
    });



    // @todo: #1.3 —  обработать события и вызвать onAction()
        // change — просто вызываем onAction без аргументов
    root.container.addEventListener('change', () => {
        onAction();
    });

    // reset — отложенный вызов, чтобы дождаться очистки полей
    root.container.addEventListener('reset', () => {
        setTimeout(onAction);
    });

    // submit — предотвращаем стандартное поведение и передаём submitter
    root.container.addEventListener('submit', (e) => {
        e.preventDefault();
        onAction(e.submitter);
    });


const render = (data) => {
    const nextRows = data.map((item) => {
/*
Сперва получите клонированный шаблон строки 
const row = cloneTemplate(rowTemplate). 
Функция вернёт вам объект с контейнером и найденными элементами, 
эти элементы по именам соответствуют полям данных, которые вам надо вывести.
*/
        const row = cloneTemplate(rowTemplate);
/*
Сделайте перебор по ключам данных 
Object.keys(item).forEach(key => { }) и в 
колбэке попробуйте присвоить значения соответствующим элементам. 
Для этого нужно проверить, что key существует в row.elements, и если это так,
 то в его textContent присвойте данные item[key]. Напомним, что в row у нас шаблон, 
 а в item — конкретная строка данных.
*/
        Object.keys(item).forEach((key) => {
            if (row.elements[key]) {
                row.elements[key].textContent = item[key];
            }
        });

        // 3. Возвращаем сам контейнер строки
        return row.container;
    });

    // 4. Заменяем все строки таблицы
    root.elements.rows.replaceChildren(...nextRows);
};

    return {...root, render};
}