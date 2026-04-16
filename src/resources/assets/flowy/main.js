document.addEventListener("DOMContentLoaded", function () {
    let rightcard = false;
    let tempblock;
    let tempblock2;

    flowy(document.getElementById("canvas"), drag, release, snapping);

    function addEventListenerMulti(type, listener, capture, selector) {
        const nodes = document.querySelectorAll(selector);
        for (let i = 0; i < nodes.length; i++) {
            nodes[i].addEventListener(type, listener, capture);
        }
    }

    function snapping(drag, first, parent) {
        const id = uuid();
        drag.setAttribute('data-id', id);
        propertiesModelInstance.addModuleToBoard(id, drag.attributes['data-alias'].value);

        return true;
    }

    function drag(block) {
        block.classList.add("blockdisabled");
        tempblock2 = block;
    }

    function release() {
        tempblock2.classList.remove("blockdisabled");
    }

    document.getElementById("close").addEventListener("click", function () {
        if (rightcard) {
            rightcard = false;
            document.getElementById("properties").classList.remove("expanded");
            setTimeout(function () {
                document.getElementById("propwrap").classList.remove("itson");
            }, 300);
            tempblock.classList.remove("selectedblock");
        }
    });

    let aclick = false;
    let noinfo = false;
    const beginTouch = function (event) {
        aclick = true;

        noinfo = !!event.target.closest(".create-flowy");
    }
    const checkTouch = function (event) {
        aclick = false;
    }
    const doneTouch = function (event) {
        if (event.type === "mouseup" && aclick && !noinfo) {
            if (!rightcard && event.target.closest(".block") && !event.target.closest(".block").classList.contains("dragging")) {
                tempblock = event.target.closest(".block");
                rightcard = true;
                document.getElementById("properties").classList.add("expanded");
                document.getElementById("propwrap").classList.add("itson");
                tempblock.classList.add("selectedblock");
                if (tempblock.attributes['data-id']) {
                    propertiesModelInstance.setModule(tempblock.attributes['data-id'].value);
                }
            }
        }
    }
    addEventListener("mousedown", beginTouch, false);
    addEventListener("mousemove", checkTouch, false);
    addEventListener("mouseup", doneTouch, false);
    addEventListenerMulti("touchstart", beginTouch, false, ".block");
});