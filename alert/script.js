// ================= GET HTML ELEMENTS =================
const tankSlider = document.getElementById("tankSlider");
const sliderValue = document.getElementById("sliderValue");
const progressFill = document.getElementById("progressFill");
const tankAlert = document.getElementById("tankAlert");
const tankStatus = document.getElementById("tankStatus");
const tankProgress = document.getElementById("tankProgress");

// ================= TANK LEVEL FUNCTION =================

function updateTankLevel() {

    // Get current slider value
    const level = Number(tankSlider.value);

    // Update percentage
    sliderValue.textContent = level + "%";

    // Update progress bar width
    progressFill.style.width = level + "%";

    // Update tank progress accessibility value
    tankProgress.setAttribute("aria-valuenow", level);

    // Update tank notification
    tankAlert.textContent =
        "Your tank level is currently " + level + "%.";

    // ================= TANK STATUS =================

    if (level <= 20) {

        // Critical Level

        tankStatus.className = "tank-status critical";
        tankStatus.innerHTML = `<span class="status-dot"></span> Critical! Tank Level Very Low`;

        progressFill.style.background = "#d64242";

    }

    else if (level <= 40) {

        // Low Level

        tankStatus.className = "tank-status low";

        tankStatus.innerHTML = `
            <span class="status-dot"></span>
            Warning! Tank Level Low
        `;

        progressFill.style.background = "#e5a000";

    }

    else {

        // Normal Level

        tankStatus.className = "tank-status";

        tankStatus.innerHTML = `
            <span class="status-dot"></span>
            Tank Level Normal
        `;

        progressFill.style.background = `
            linear-gradient(
                90deg,
                var(--primary-color),
                var(--secondary-color)
            )
        `;

    }

}


// ================= SLIDER EVENT =================

tankSlider.addEventListener("input", updateTankLevel);