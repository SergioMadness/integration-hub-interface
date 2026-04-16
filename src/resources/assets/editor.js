const conditionBlockModel = function (module) {
    const self = this;

    self.selectedModule = ko.observable(module);
    self.selectedField = null;
    self.freeInput = null;
    self.isNot = false;
    self.condition = null;
    self.value = null;
};

const targetBlock = function () {
    const self = this;

    self.conditions = ko.observableArray();
    self.target = null;

    self.addCondition = function () {
        self.conditions.push(new conditionBlockModel());
    };

    self.removeCondition = function (item) {
        self.conditions.remove(item);
    };

    if (self.conditions.length === 0) {
        self.addCondition();
    }
}

const ioModel = function (key, val) {
    const self = this;

    self.key = key;
    self.value = val;
};

const moduleModel = function (id, alias, name, settings, availableInput, availableOutput) {
    const self = this;

    self.id = id;
    self.alias = alias;
    self.name = name;
    self.availableInput = [];
    self.availableOutput = [];
    self.settings = [];
    self.targetBlocks = ko.observableArray();

    for (let key in availableInput) {
        self.availableInput.push(new ioModel(key, availableInput[key]));
    }
    for (let key in availableOutput) {
        self.availableOutput.push(new ioModel(key, availableOutput[key]));
    }
    for (let key in settings) {
        self.settings.push(new optionModel(key, settings[key].name, settings[key].type));
    }

    self.addTargetBlock = function () {
        self.targetBlocks.push(new targetBlock());
    };

    self.deleteTargetBlock = function (block) {
        self.targetBlocks.remove(block);
    };

    self.clone = function () {
        return new moduleModel(self.id, self.alias, self.name, self.availableInput, self.availableOutput);
    }
};

const optionModel = function (alias, name, type, value) {
    const self = this;

    self.alias = alias;
    self.name = name;
    self.type = type;
    self.value = value;
};

const propertiesModel = function () {
    const self = this;

    self.properties = ko.observableArray();

    self.currentModule = ko.observable();
    self.usedModules = ko.observableArray();

    self.availableProperties = [];
    self.usedModulesMap = [];

    self.propertiesVisible = ko.observable(false);
    self.conditionsVisible = ko.observable(true);

    self.availableModules = ko.observableArray();

    self.availableConditions = [
        '=',
        '>',
        '<',
        '!',
        'between',
        'in',
        'empty'
    ];

    self.showProperties = function () {
        self.propertiesVisible(true);
        self.conditionsVisible(false);
    };

    self.showConditions = function () {
        self.propertiesVisible(false);
        self.conditionsVisible(true);
    };

    self.setProperties = function (properties) {
        self.properties(properties);
    };

    self.pushModule = function (id, alias, name, settings, input, output) {
        self.availableModules.push(new moduleModel(id, alias, name, settings, input, output));
    };

    function getModule(alias) {
        const modules = self.availableModules();
        for (let key in modules) {
            if (modules[key].alias === alias) {
                return modules[key].clone();
            }
        }
    }

    self.setModule = function (id) {
        self.currentModule(self.usedModulesMap[id]);
    };

    self.addModuleToBoard = function (id, alias) {
        const newModule = getModule(alias);
        newModule.id = id;
        self.usedModulesMap[id] = newModule;
        self.usedModules.push(newModule);
        if (!self.availableProperties[alias]) {
            self.availableProperties[alias] = [];
        }
        self.availableProperties[alias][id] = newModule.settings;
    };

    function prepareConditions(conditions, target) {
        const condition = conditions[0];
        const conditionBlock = {
            field: condition.freeInput,
            operation: (condition.isNot ? '!|' : '') + condition.condition,
            value1: condition.condition,
        };
        if (condition.condition === 'in') {
            conditionBlock.value1 = condition.value?.split(',');
        }
        if (condition.condition === 'between') {
            const betweenValues = condition.value?.split(',');
            conditionBlock.value1 = betweenValues[0];
            conditionBlock.value2 = betweenValues[1];
        }

        const otherConditions = conditions.slice(1);
        if (otherConditions.length > 0) {
            conditionBlock.success = [
                prepareConditions(otherConditions)
            ];
        } else {
            conditionBlock.result = [target.id];
        }

        return conditionBlock;
    }

    function formatBlock(item) {
        let id = null;
        for (let ai in item.attr) {
            if (item.attr[ai]['data-id']) {
                id = item.attr[ai]['data-id'];
            }
        }
        if (!id) {
            throw {message: 'Can\'t find block id'};
        }

        const module = self.usedModulesMap[id];
        if (!module) {
            throw {message: 'Can\'t find used module'};
        }

        const targetBlocks = module.targetBlocks();
        let conditions = [];
        let next = [];
        for (let i in targetBlocks) {
            conditions.push(prepareConditions(targetBlocks[i].conditions(), targetBlocks[i].target));
            if (targetBlocks[i].target) {
                next.push(targetBlocks[i].target.id);
            }
        }

        return {
            'id': id,
            'next': next,
            'prev': '',
            'condition': conditions
        };
    }

    self.generateConfig = function () {
        let result = {};
        const flowyData = flowy.output()['blocks'] ?? [];

        for (let i in flowyData) {
            let block = formatBlock(flowyData[i]);
        }
    };

    self.parseConfig = function (config) {

    };
};

let propertiesModelInstance = null;
$(document).ready(function () {
    propertiesModelInstance = new propertiesModel();

    ko.applyBindings(propertiesModelInstance, document.getElementById('properties'));
});