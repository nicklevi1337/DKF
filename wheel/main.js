// Колесо фортуны. Основа — wheel от shtrih (open-hpg), p5.js 1.0.
// минифицированная сборка p5: ~620 КБ вместо ~1.7 МБ
import p5 from 'p5/lib/p5.min.js';
import { wheelSketch } from './sketch.js';
import { dataSets } from '../src/data/wheel-sets.js';
import { asset } from '../src/lib/asset.js';

// Ролики лежат в public/wheel/videos/. Колесо крутится 22 с и потом ставит видео на паузу,
// поэтому файлы обрезаны до проигрываемого куска (24 с). Формат: 'файл' или ['файл', секунда старта].
const videoList = (list) =>
    list.map((v) => (Array.isArray(v) ? [asset(`wheel/videos/${v[0]}`), v[1]] : asset(`wheel/videos/${v}`)));
let currentDataSet = 'items',
    editedDataSets = {};
    



const editDialog = document.getElementById('dialog-edit'),
    editButton = document.getElementById('btn-edit'),
    editConfirmButton = editDialog.getElementsByClassName('apply')[0],
    editOptions = editDialog.getElementsByClassName('options')[0],
    editPresets = editDialog.getElementsByClassName('presets')[0],
    optionClick = function (option, checked) {
        editedDataSets[currentDataSet][option] = checked;
    },
    generateOptions = function (dataObject) {
        // раньше было innerHTML с onchange="optionClick('...')" — ломалось на названиях с кавычками
        const nodes = [];
        for (const name of Object.keys(dataObject)) {
            const label = document.createElement('label');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = Boolean(dataObject[name]);
            checkbox.addEventListener('change', () => optionClick(name, checkbox.checked));
            label.append(checkbox, name);
            nodes.push(label, document.createElement('br'));
        }

        return nodes;
    },
    resetEditedDataSet = function () {
        editedDataSets[currentDataSet] = Object.fromEntries(dataSets[currentDataSet].map(v => v).sort().map(v => [v, true]));
    },
    editedDataToArray = function () {
        let result = [];

        for (let [key, value] of Object.entries(editedDataSets[currentDataSet])) {
            if (value) {
                result.push(key)
            }
        }

        return result;
    }
;

editButton.addEventListener('click', function () {
    if (currentDataSet === 'custom') {
        p5Instance.mouseDragEnable(false);
        customDialog.style.display = 'block';

        return;
    }

    editDialog.style.display = 'block';
    p5Instance.mouseDragEnable(false);

    editPresets.innerHTML = '';
    editPresets.append(...presets.getNodes(currentDataSet));
    editOptions.replaceChildren(...generateOptions(editedDataSets[currentDataSet]));
});
editConfirmButton.addEventListener('click', function () {
    editDialog.style.display = 'none';
    p5Instance.mouseDragEnable();

    p5Instance.setData(editedDataToArray());
});

class Preset {
    constructor(title, disabledEntries, isDefault) {
        this._title = title;
        this._disabledEntries = disabledEntries;
        this._isDefault = Boolean(isDefault);
    }

    get isDefault() {
        return this._isDefault;
    }

    get domNode() {
        const el = document.createElement('a');

        el.setAttribute('href', '#');
        el.appendChild(document.createTextNode(this._title));
        el.addEventListener('click', this.handleClick.bind(this));

        return el;
    }

    handleClick() {
        resetEditedDataSet();

        for(const i in this._disabledEntries) {
            if (editedDataSets[currentDataSet][this._disabledEntries[i]]) {
                editedDataSets[currentDataSet][this._disabledEntries[i]] = false;
            }
        }

        editOptions.replaceChildren(...generateOptions(editedDataSets[currentDataSet]));

        return false;
    }
}

class PresetAll extends Preset {
    constructor(isDefault) {
        super('Выбрать всё', [], isDefault);
    }
}

class PresetWithoutSpecialRolls extends Preset {
    constructor(isDefault) {
        super(
            'Без спецроллов',
            [
                'Чуйка на говно',
                'Выбор Бумера',
                'Выбор Зумера',
                'Чат здесь закон',
                'Я здесь закон',
                'Never Lucky',
            ],
            isDefault
        );
    }
}

class Presets {
    constructor() {
        this._presets = {
            // inventory: [
             //   new PresetAll(),
            // ],
            effects: [
                new PresetAll(),
                new PresetWithoutSpecialRolls(true),
            ],
            debuffs: [
                new PresetAll(),
                new PresetWithoutSpecialRolls(true),
            ],
            buffs: [
                new PresetAll(),
                new PresetWithoutSpecialRolls(true),
            ],
            streamers: [
                new PresetAll(),
            ],
        };
    }

    hasPreset(dataSetKey) {
        return !!this._presets[dataSetKey];
    }

    getNodes(dataSetKey) {
        let result = [];

        for(const i in this._presets[dataSetKey]) {
            if (i % 2) {
                result.push(document.createTextNode(', '));
            }
            result.push(this._presets[dataSetKey][i].domNode);
        }

        return result;
    }

    applyDefaults(dataSetKey) {
        for(const i in this._presets[dataSetKey]) {
            if (this._presets[dataSetKey][i].isDefault) {
                this._presets[dataSetKey][i].handleClick();
            }
        }
    }
}

const presets = new Presets;

const pad = (n, len) => String(n).padStart(len, '0');

// Картинка для пункта колеса по его индексу в наборе.
function getImageURI(index) {
    let result = 'items/images/000.png',
        offset = 0
    ;
    switch (currentDataSet) {
        case "items":
            offset = 50;
        // fallthrough
        case "effects":
            result = `items/images/${pad(index + 1 + offset, 3)}.png`;
            break;

        case "buffs":
            result = `items/images/${pad(index + 1 + offset, 4)}.png`;
            break;

        case "debuffs": {
            const mapping = [52, 56, 61, 68, 70, 74, 81, 82, 83, 84, 85, 86];
            result = `items/images/${pad(mapping[index], 3)}.png`;
            break;
        }

        case "coin":
            result = 'images/coin-obverse-20.png';
            if (index === 1) {
                result = 'images/coin-reverse-20.png';
            }
            if (index === 10) {
                result = 'images/coin-gurt.png';
            }
            break;

        case "streamers":
            result = `wheel/images/${dataSets[currentDataSet][index]}.png`;
            break;
    }

    return asset(result);
}


const p5Instance = new p5(wheelSketch);

p5Instance.onAfterSetup = function () {
    p5Instance.setVideos(videoList([
        'uchit-krutit-rulem-pod-phonk.webm',
        'papich.webm',
        'putin-walking-meme-full-version.webm',
        'jojo-s-bizarre-makeup-tutorial.webm',
        'puzantos-bumagi-morrowind.webm',
        'meddison-shooting-stars.webm',
        'all-star-but-they-don-t-stop-coming-pitc.webm',
        'pinoki-pingana-havana-by-camila-cabello.webm',
        ['noisestorm-crab-rave-official-music-vide.webm', p5Instance.random([0, 62])],
        '14278244937910.webm',
        '14686000376951.webm',
        're-upload-1080p-honk-honk.webm',
        'pablo.webm',
        'chika-vibes-kaguya-sama-love-is-war.webm',
        'best-chika-meme-ever-anime-characters-in.webm',
        'sigma.webm',
        'respect.webm',
        'goyda.webm',
        'meddison-driftit-pod-fonk.webm',
        '01.webm',
        '02.webm',
        '03.webm',
        '04.webm',
        '06.webm',
        '08.webm',
        '09.webm',
        '10.webm',
        '12.webm',
        '13.webm',
        '14.webm',
        '16.webm',
        '17.webm',
        '18.webm',
        '19.webm',
        '21.webm',
        '22.webm',
        '23.webm',
        '24.webm',
        '25.webm',
        '26.webm',
        '27.webm',
        '28.webm',
        '29.webm',
        '30.webm',
        '31.webm',
        '32.webm',
    ]));
};

const image = document.querySelector('#item-image img'); 
p5Instance.onSelectItem = function(data, selectedKey) { 
    if (dataSets[currentDataSet]) { 
        image.src = getImageURI(dataSets[currentDataSet].indexOf(data[selectedKey])); 
    } 
    else { 
        image.src = asset('items/images/000.png'); 
    } 
}; 

const customDialog = document.getElementById('custom-list'),
    customTextarea = customDialog.getElementsByTagName('textarea')[0],
    customButton = customDialog.getElementsByTagName('button')[0]
;

customButton.addEventListener('click', function () {
    customDialog.style.display = 'none';

    p5Instance.setData(customTextarea.value.split('\n'));
    p5Instance.mouseDragEnable();
});

let radios = document.querySelectorAll('[name="list"]');
for(let i = 0; i < radios.length; i++) {
    radios[i].addEventListener('click', function () {
        currentDataSet = this.value;

        if (this.value === 'custom') {
            p5Instance.mouseDragEnable(false);
            customDialog.style.display = 'block';

            return;
        }

        customDialog.style.display = 'none';
        p5Instance.mouseDragEnable();

        if (presets.hasPreset(currentDataSet)) {
            if (!editedDataSets[currentDataSet]) {
                resetEditedDataSet();
                presets.applyDefaults(currentDataSet);
            }

            p5Instance.setData(editedDataToArray());
            editButton.removeAttribute('disabled');
        }
        else {
            p5Instance.setData(dataSets[currentDataSet]);
            editButton.setAttribute('disabled', 'disabled');
        }
    });

    // Выбираем начальный вариант при загрузке страницы
    if (radios[i].hasAttribute('checked')) {
        radios[i].dispatchEvent(new Event('click'));
    }
}


/*

'Облизанный ободок унитаза',
        'Ловушка Джокера',
        'Знаток выгоды',
        'Стримбернар',
        'В бухгалтерии все перепутали',
        'Скупщик гречи',
        'Грабли',
        'Выключенный ОБС',
        'ОПЯТЬ НДИДИ',
        'Шуточное колесо',
        'Вор',
        'Чат выбирает',
        'Ультрамошна',
        'Суд присяжных',
        'Тест на вирус',
        'Успешная вылазка',
        'Штаны на 40 хрывень',
        'ВзрывОчка',
        'Залутанная локация',
        'Конченное событие',
        'Комбо неудач',
        'Дух Рэмбо',
        'Настоящий бунтарь',
        'Чуйка на говно',
        'Не та позиция тебе выпала, стремлер',
        'Выбор Бумера',
        'Выбор Зумера',
        'Чат здесь закон',
        'Я здесь закон',
        'Три топора',
        'Сраное колдунье',
        'Два по цене одного',
        'Интрига',
        'РокировОЧКА',
        'По магазинам с чатом',
        'Открытая пачка сухариков',
        'Сырое мясо',
        'Проблев',
        'Кефир с замазанным сроком годности',
        'Таблетки без названия',
        'Сладкий рулет ХПГ',
        'Подземное убежище',
        'Аттракцион невиданной щедрости',
        'Never Lucky',
        'Сахарные бомбы',
        'Наелся и спит',
        'Предательский столб',
        'Падение пиццианской башни',
        'Полное свинство',





        buffs: [
        'Успешная вылазка',
        'Облизанный ободок унитаза',
        'Скупщик гречи',
        'ОПЯТЬ НДИДИ',
        'Вор',
        'Чат выбирает',
        'Тест на вирус',
        'Штаны на 40 хрывень',
        'Залутанная локация',
        'Конченное событие',
        'Комбо неудач',
        'Дух Рэмбо',
        'Не та позиция тебе выпала, стремлер',
        'Чуйка на говно',
        'Три топора',
        'Аттракцион невиданной щедрости',
        'Предательский столб',
        'Падение пиццианской башни',
    ]

*/