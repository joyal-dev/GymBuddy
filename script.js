let routines = [];
let schedules = [];
let editingScheduleIndex = -1;
const ROUTINES_KEY = "gymbuddy_routines";
const SCHEDULES_KEY = "gymbuddy_schedules";

const exerciseLibrary = {
    "Upper Body": ["Push-ups", "Pull-ups", "Incline Dumbbell Press", "Bent-Over Rows"],
    "Back": ["Lat Pulldown", "Seated Cable Row", "Deadlift", "Single Arm Row"],
    "Biceps": ["Barbell Curl", "Hammer Curl", "Concentration Curl", "Preacher Curl"],
    "Chest": ["Bench Press", "Incline Press", "Chest Fly", "Dips"],
    "Shoulders": ["Overhead Press", "Lateral Raise", "Face Pull", "Arnold Press"],
    "Triceps": ["Tricep Pushdown", "Skull Crushers", "Close-Grip Bench Press", "Overhead Extension"],
    "Core": ["Plank", "Hanging Leg Raise", "Russian Twist", "Cable Crunch"],
    "Legs": ["Barbell Squat", "Leg Press", "Romanian Deadlift", "Walking Lunges"],
    "Glutes": ["Hip Thrust", "Bulgarian Split Squat", "Glute Bridge", "Cable Kickback"]
};

// Goal Saving
function saveGoal() {
    const goalType = document.getElementById("goalType").value;
    const targetWeight = document.getElementById("targetWeight").value;
    const targetReps = document.getElementById("targetReps").value;

    const goal = {
        goalType,
        targetWeight,
        targetReps
    };

    localStorage.setItem("goal", JSON.stringify(goal));
    document.getElementById("goalDisplay").innerText =
        `Goal: ${goalType}, Target Weight: ${targetWeight}kg, Target Reps: ${targetReps}`;
}

// Routine Creation
function getSelectedMuscleGroups() {
    return [...document.querySelectorAll('input[name="muscleGroup"]:checked')].map(input => input.value);
}

function getExerciseCountBySessionLength(length) {
    const minutes = Number(length);
    if (minutes <= 30) return 4;
    if (minutes <= 45) return 6;
    if (minutes <= 60) return 8;
    return 10;
}

function generateExercises() {
    const selectedGroups = getSelectedMuscleGroups();
    const routineExercises = document.getElementById("routineExercises");
    const sessionLength = document.getElementById("sessionLength").value;
    const exerciseCount = getExerciseCountBySessionLength(sessionLength);

    if (!selectedGroups.length) {
        alert("Please select at least one target muscle group.");
        return;
    }

    const pool = selectedGroups.flatMap(group => exerciseLibrary[group] || []);
    const uniqueExercises = [...new Set(pool)].slice(0, exerciseCount);

    routineExercises.value = uniqueExercises.join(", ");
}

function createRoutine() {
    const name = document.getElementById("routineName").value;
    const exercises = document.getElementById("routineExercises").value
        .split(",")
        .map(exercise => exercise.trim())
        .filter(Boolean);
    const muscleGroups = getSelectedMuscleGroups();
    const trainingStyle = document.getElementById("trainingStyle").value;
    const experienceLevel = document.getElementById("experienceLevel").value;
    const sessionLength = document.getElementById("sessionLength").value;

    if (!name.trim()) {
        alert("Please enter a routine name.");
        return;
    }

    if (!muscleGroups.length) {
        alert("Please select at least one target muscle group.");
        return;
    }

    if (!exercises.length) {
        alert("Please add exercises or use Generate Exercises.");
        return;
    }

    const routine = {
        name: name.trim(),
        exercises,
        muscleGroups,
        trainingStyle,
        experienceLevel,
        sessionLength
    };

    routines.push(routine);
    saveRoutines();
    updateRoutineUI();
    updateRoutineSelect();
}

function loadTemplate(type) {
    const templates = {
        fullBody: {
            name: "Full Body",
            exercises: ["Squats", "Push-ups", "Deadlifts", "Pull-ups"],
            muscleGroups: ["Upper Body", "Legs", "Core"],
            trainingStyle: "Hypertrophy",
            experienceLevel: "Beginner",
            sessionLength: "45"
        },
        strength: {
            name: "Strength",
            exercises: ["Bench Press", "Barbell Squat", "Overhead Press", "Rows"],
            muscleGroups: ["Chest", "Back", "Legs"],
            trainingStyle: "Strength",
            experienceLevel: "Intermediate",
            sessionLength: "60"
        },
        fatLoss: {
            name: "Fat Loss",
            exercises: ["Burpees", "Jump Rope", "Mountain Climbers", "High Knees"],
            muscleGroups: ["Upper Body", "Legs", "Core"],
            trainingStyle: "Fat Loss",
            experienceLevel: "Beginner",
            sessionLength: "30"
        }
    };

    routines.push(templates[type]);
    saveRoutines();
    updateRoutineUI();
    updateRoutineSelect();
}

function updateRoutineUI() {
    const list = document.getElementById("routineList");
    list.innerHTML = "";

    routines.forEach(r => {
        const li = document.createElement("li");
        const groups = r.muscleGroups && r.muscleGroups.length ? r.muscleGroups.join(", ") : "General";
        li.innerText = `${r.name} [${groups}] (${r.trainingStyle || "Custom"}, ${r.experienceLevel || "All Levels"}, ${r.sessionLength || "45"} mins): ${r.exercises.join(", ")}`;
        list.appendChild(li);
    });
}

function updateRoutineSelect() {
    const select = document.getElementById("routineSelect");
    select.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";

    if (!routines.length) {
        placeholder.innerText = "No routines yet - create or load a template";
        placeholder.disabled = true;
        placeholder.selected = true;
        select.appendChild(placeholder);
        return;
    }

    placeholder.innerText = "Select a routine";
    placeholder.disabled = true;
    placeholder.selected = true;
    select.appendChild(placeholder);

    routines.forEach((r, index) => {
        const option = document.createElement("option");
        option.value = index;
        option.innerText = r.name;
        select.appendChild(option);
    });
}

// Schedule Workout
function scheduleWorkout() {
    const date = document.getElementById("workoutDate").value;
    const time = document.getElementById("workoutTime").value;
    const routineIndex = document.getElementById("routineSelect").value;

    if (!routines.length || routineIndex === "") {
        alert("Please create a routine before scheduling a workout.");
        return;
    }

    const schedule = {
        date,
        time,
        routine: routines[routineIndex].name
    };

    if (editingScheduleIndex >= 0) {
        schedules[editingScheduleIndex] = schedule;
        editingScheduleIndex = -1;
    } else {
        schedules.push(schedule);
    }

    saveSchedules();
    updateCalendarUI();
    updateScheduleButtonState();
    scheduleReminder(schedule);
}

function updateCalendarUI() {
    const list = document.getElementById("calendarList");
    list.innerHTML = "";

    schedules.forEach((s, index) => {
        const li = document.createElement("li");

        const item = document.createElement("div");
        item.className = "schedule-item";

        const text = document.createElement("span");
        text.className = "schedule-text";
        text.innerText = `${s.date} at ${s.time} - ${s.routine}`;

        const actions = document.createElement("div");
        actions.className = "schedule-actions";

        const editBtn = document.createElement("button");
        editBtn.className = "icon-btn edit-btn";
        editBtn.type = "button";
        editBtn.innerText = "✏";
        editBtn.title = "Edit workout";
        editBtn.onclick = () => startEditSchedule(index);

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "icon-btn delete-btn";
        deleteBtn.type = "button";
        deleteBtn.innerText = "🗑";
        deleteBtn.title = "Delete workout";
        deleteBtn.onclick = () => deleteSchedule(index);

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);
        item.appendChild(text);
        item.appendChild(actions);
        li.appendChild(item);
        list.appendChild(li);
    });
}

function startEditSchedule(index) {
    const selected = schedules[index];
    if (!selected) return;

    editingScheduleIndex = index;
    document.getElementById("workoutDate").value = selected.date;
    document.getElementById("workoutTime").value = selected.time;

    const routineIndex = routines.findIndex(r => r.name === selected.routine);
    document.getElementById("routineSelect").value = routineIndex >= 0 ? String(routineIndex) : "";

    updateScheduleButtonState();
}

function deleteSchedule(index) {
    schedules.splice(index, 1);

    if (editingScheduleIndex === index) {
        editingScheduleIndex = -1;
    } else if (editingScheduleIndex > index) {
        editingScheduleIndex -= 1;
    }

    saveSchedules();
    updateCalendarUI();
    updateScheduleButtonState();
}

function updateScheduleButtonState() {
    const scheduleBtn = document.getElementById("scheduleBtn");
    if (!scheduleBtn) return;
    scheduleBtn.innerText = editingScheduleIndex >= 0 ? "Update Workout" : "Schedule";
}

// Smart Reminder
function scheduleReminder(schedule) {
    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") {
        Notification.requestPermission();
    }

    const workoutTime = new Date(`${schedule.date}T${schedule.time}`);
    const now = new Date();
    const timeDiff = workoutTime - now - (10 * 60 * 1000);

    if (timeDiff > 0) {
        setTimeout(() => {
            new Notification("Workout Reminder", {
                body: `Your ${schedule.routine} workout starts in 10 minutes!`
            });
        }, timeDiff);
    }
}

function saveRoutines() {
    localStorage.setItem(ROUTINES_KEY, JSON.stringify(routines));
}

function saveSchedules() {
    localStorage.setItem(SCHEDULES_KEY, JSON.stringify(schedules));
}

function loadState() {
    const savedRoutines = JSON.parse(localStorage.getItem(ROUTINES_KEY) || "[]");
    const savedSchedules = JSON.parse(localStorage.getItem(SCHEDULES_KEY) || "[]");

    routines = Array.isArray(savedRoutines) ? savedRoutines : [];
    schedules = Array.isArray(savedSchedules) ? savedSchedules : [];
}

function initApp() {
    loadState();
    updateRoutineUI();
    updateRoutineSelect();
    updateCalendarUI();
    updateScheduleButtonState();
}

initApp();
