
/* =========================================
   BATTERY MATRIX
   Energy Intelligence Engine
   Developed by Sabarish P
========================================= */

"use strict";

/* -----------------------------------------
   ELEMENT REFERENCES
----------------------------------------- */

const $ = (id) => document.getElementById(id);

const elements = {
    initial: $("initialBattery"),
    rate: $("consumptionRate"),
    time: $("usageTime"),

    calculate: $("calculateBtn"),
    sample: $("sampleBtn"),
    message: $("inputMessage"),

    initialStat: $("initialStat"),
    usedStat: $("usedStat"),
    remainingStat: $("remainingStat"),
    lifeStat: $("lifeStat"),

    batteryPercent: $("batteryPercent"),
    batteryCircle: $("batteryCircle"),

    metricInitial: $("metricInitial"),
    metricUsed: $("metricUsed"),
    metricRemaining: $("metricRemaining"),
    metricRate: $("metricRate"),
    metricTime: $("metricTime"),

    matrixInitial: $("matrixInitial"),
    matrixRate: $("matrixRate"),
    matrixTime: $("matrixTime"),
    matrixConsumed: $("matrixConsumed"),
    matrixRemaining: $("matrixRemaining"),
    matrixLife: $("matrixLife"),

    predictionValue: $("predictionValue"),
    predictionText: $("predictionText"),

    simulationFill: $("simulationFill"),
    simulationPercent: $("simulationPercent"),
    simulationTime: $("simulationTime"),
    simulationStatus: $("simulationStatus"),

    runSimulation: $("runSimulation"),
    stopSimulation: $("stopSimulation"),
    resetSimulation: $("resetSimulation")
};


/* -----------------------------------------
   APPLICATION STATE
----------------------------------------- */

let batteryData = {
    initial: 100,
    rate: 5,
    time: 5,
    consumed: 25,
    remaining: 75,
    life: 15
};

let simulation = {
    running: false,
    interval: null,
    elapsed: 0,
    progress: 100
};


/* -----------------------------------------
   HELPER FUNCTIONS
----------------------------------------- */

function formatNumber(value, decimals = 1) {
    return Number(value.toFixed(decimals)).toString();
}

function showMessage(message, type = "success") {
    elements.message.textContent = message;

    elements.message.style.color =
        type === "error" ? "#ff8585" : "#73f5ad";
}

function formatHours(value) {
    if (!Number.isFinite(value)) return "N/A";

    if (value >= 24) {
        const days = Math.floor(value / 24);
        const hours = value % 24;

        return `${days} day(s), ${formatNumber(hours, 1)} hour(s)`;
    }

    return `${formatNumber(value, 2)} hours`;
}


/* -----------------------------------------
   READ AND VALIDATE INPUTS
----------------------------------------- */

function readInputs() {

    const initial = Number(elements.initial.value);
    const rate = Number(elements.rate.value);
    const time = Number(elements.time.value);

    if (
        elements.initial.value.trim() === "" ||
        elements.rate.value.trim() === "" ||
        elements.time.value.trim() === ""
    ) {
        showMessage("Please fill in all three input fields.", "error");
        return null;
    }

    if (!Number.isFinite(initial) ||
        !Number.isFinite(rate) ||
        !Number.isFinite(time)) {

        showMessage("Please enter valid numerical values.", "error");
        return null;
    }

    if (initial < 0 || initial > 100) {
        showMessage("Initial battery must be between 0 and 100%.", "error");
        return null;
    }

    if (rate <= 0 || rate > 100) {
        showMessage("Consumption rate must be greater than 0 and at most 100.", "error");
        return null;
    }

    if (time < 0 || time > 1000) {
        showMessage("Usage duration must be between 0 and 1000 hours.", "error");
        return null;
    }

    return { initial, rate, time };
}


/* -----------------------------------------
   MATHEMATICAL CALCULATION ENGINE

   C = R × T
   B = I - C
   L = B / R
----------------------------------------- */

function calculateBattery(data) {

    const consumed = data.rate * data.time;

    const actualConsumed = Math.min(
        data.initial,
        consumed
    );

    const remaining = Math.max(
        0,
        data.initial - consumed
    );

    const life = remaining / data.rate;

    return {
        initial: data.initial,
        rate: data.rate,
        time: data.time,
        consumed: actualConsumed,
        remaining: remaining,
        life: life,
        depleted: consumed >= data.initial && data.initial > 0
    };
}


/* -----------------------------------------
   UPDATE OVERVIEW STATISTICS
----------------------------------------- */

function updateOverview(data) {

    elements.initialStat.textContent =
        `${formatNumber(data.initial)}%`;

    elements.usedStat.textContent =
        `${formatNumber(data.consumed)}%`;

    elements.remainingStat.textContent =
        `${formatNumber(data.remaining)}%`;

    elements.lifeStat.textContent =
        `${formatNumber(data.life, 2)} H`;
}


/* -----------------------------------------
   UPDATE BATTERY ANALYTICS
----------------------------------------- */

function updateAnalytics(data) {

    elements.batteryPercent.textContent =
        `${formatNumber(data.remaining)}%`;

    const percentage = data.initial > 0
        ? (data.remaining / data.initial) * 100
        : 0;

    const consumedPercentage = 100 - percentage;

    elements.batteryCircle.style.background =
        `conic-gradient(
            #73f5ad 0% ${percentage}%,
            #a78bfa ${percentage}% 100%
        )`;

    elements.metricInitial.textContent =
        `${formatNumber(data.initial)}%`;

    elements.metricUsed.textContent =
        `${formatNumber(data.consumed)}%`;

    elements.metricRemaining.textContent =
        `${formatNumber(data.remaining)}%`;

    elements.metricRate.textContent =
        `${formatNumber(data.rate)}% / hr`;

    elements.metricTime.textContent =
        `${formatNumber(data.time)} hours`;
}


/* -----------------------------------------
   UPDATE MATRIX ENGINE
----------------------------------------- */

function updateMatrix(data) {

    elements.matrixInitial.textContent =
        formatNumber(data.initial);

    elements.matrixRate.textContent =
        formatNumber(data.rate);

    elements.matrixTime.textContent =
        formatNumber(data.time);

    elements.matrixConsumed.textContent =
        formatNumber(data.consumed);

    elements.matrixRemaining.textContent =
        formatNumber(data.remaining);

    elements.matrixLife.textContent =
        formatNumber(data.life, 2);
}


/* -----------------------------------------
   UPDATE BATTERY PREDICTION
----------------------------------------- */

function updatePrediction(data) {

    elements.predictionValue.innerHTML =
        `${formatNumber(data.life, 2)} <span>HOURS</span>`;

    if (data.initial === 0) {

        elements.predictionText.textContent =
            "No initial battery charge is available.";

    } else if (data.remaining === 0) {

        elements.predictionText.textContent =
            "The battery is theoretically depleted.";

    } else {

        elements.predictionText.textContent =
            `At ${formatNumber(data.rate)}% consumption per hour, approximately ${formatNumber(data.life, 2)} hours of battery life remain.`;
    }
}


/* -----------------------------------------
   MAIN ANALYSIS FUNCTION
----------------------------------------- */

function analyseBattery() {

    const inputs = readInputs();

    if (!inputs) return;

    const result = calculateBattery(inputs);

    batteryData = result;

    updateOverview(result);
    updateAnalytics(result);
    updateMatrix(result);
    updatePrediction(result);

    resetSimulation();

    showMessage(
        "Analysis completed successfully. All mathematical results updated."
    );
}


/* -----------------------------------------
   LOAD SAMPLE DATA
----------------------------------------- */

function loadSampleData() {

    elements.initial.value = 100;
    elements.rate.value = 5;
    elements.time.value = 5;

    analyseBattery();

}


/* -----------------------------------------
   SIMULATION ENGINE
----------------------------------------- */

function updateSimulationDisplay() {

    const remaining = Math.max(
        0,
        batteryData.initial -
        (batteryData.rate * simulation.elapsed)
    );

    const percentage = batteryData.initial > 0
        ? (remaining / batteryData.initial) * 100
        : 0;

    simulation.progress = percentage;

    elements.simulationFill.style.width =
        `${percentage}%`;

    elements.simulationPercent.textContent =
        `${formatNumber(remaining)}%`;

    elements.simulationTime.textContent =
        `${formatNumber(simulation.elapsed, 1)} HOURS`;

    if (percentage <= 20) {
        elements.simulationFill.style.background =
            "linear-gradient(90deg, #f87171, #fb923c)";
    } else {
        elements.simulationFill.style.background =
            "linear-gradient(90deg, #39c98a, #73f5ad)";
    }
}


/* -----------------------------------------
   RUN SIMULATION
----------------------------------------- */

function runSimulation() {

    if (simulation.running) return;

    if (batteryData.initial <= 0) {
        elements.simulationStatus.textContent = "NO BATTERY";
        return;
    }

    if (batteryData.remaining <= 0) {
        elements.simulationStatus.textContent = "DEPLETED";
        return;
    }

    simulation.running = true;

    elements.simulationStatus.textContent = "RUNNING";

    simulation.interval = setInterval(() => {

        simulation.elapsed += 0.1;

        updateSimulationDisplay();

        const currentBattery = Math.max(
            0,
            batteryData.initial -
            batteryData.rate * simulation.elapsed
        );

        if (currentBattery <= 0) {

            stopSimulation();

            elements.simulationStatus.textContent =
                "DEPLETED";

            return;
        }

        if (simulation.elapsed >= batteryData.time) {

            stopSimulation();

            elements.simulationStatus.textContent =
                "COMPLETED";

        }

    }, 100);

}


/* -----------------------------------------
   STOP SIMULATION
----------------------------------------- */

function stopSimulation() {

    if (simulation.interval !== null) {
        clearInterval(simulation.interval);
        simulation.interval = null;
    }

    simulation.running = false;

    if (simulation.progress > 0 &&
        elements.simulationStatus.textContent === "RUNNING") {

        elements.simulationStatus.textContent = "PAUSED";
    }
}


/* -----------------------------------------
   RESET SIMULATION
----------------------------------------- */

function resetSimulation() {

    stopSimulation();

    simulation.elapsed = 0;
    simulation.progress = 100;

    elements.simulationStatus.textContent = "STANDBY";

    updateSimulationDisplay();

}


/* -----------------------------------------
   NAVIGATION ACTIVE STATE
----------------------------------------- */

function setupNavigation() {

    const links = document.querySelectorAll(".nav-link");

    links.forEach(link => {

        link.addEventListener("click", () => {

            links.forEach(item =>
                item.classList.remove("active")
            );

            link.classList.add("active");

        });

    });

}


/* -----------------------------------------
   EVENT LISTENERS
----------------------------------------- */

elements.calculate.addEventListener(
    "click",
    analyseBattery
);

elements.sample.addEventListener(
    "click",
    loadSampleData
);

elements.runSimulation.addEventListener(
    "click",
    runSimulation
);

elements.stopSimulation.addEventListener(
    "click",
    stopSimulation
);

elements.resetSimulation.addEventListener(
    "click",
    resetSimulation
);


/* -----------------------------------------
   INITIALISE APPLICATION
----------------------------------------- */

function initialiseApplication() {

    setupNavigation();

    elements.initial.value = 100;
    elements.rate.value = 5;
    elements.time.value = 5;

    analyseBattery();

    console.log(
        "BATTERY MATRIX | Energy Intelligence Engine Initialised"
    );

    console.log(
        "Developed by Sabarish P | B.Tech IT"
    );

}

initialiseApplication();
