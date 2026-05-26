let tasks = [];

const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const taskDesc = document.getElementById("taskDesc");
const tasksList = document.getElementById("tasksList");
const filterInput = document.getElementById("filterInput");

const cityInput = document.getElementById("cityInput");
const getWeatherBtn = document.getElementById("getWeatherBtn");
const weatherResult = document.getElementById("weatherResult");


// Load Tasks
function loadTasks(){

  tasks = JSON.parse(localStorage.getItem("tasks")) || [];

}


// Save Tasks
function saveTasks(){

  localStorage.setItem("tasks", JSON.stringify(tasks));

}


// Render Tasks
function renderTasks(list = tasks){

  tasksList.innerHTML = "";

  if(list.length === 0){

    tasksList.innerHTML = `
      <p class="empty">No tasks found</p>
    `;

    return;
  }

  list.forEach(task => {

    const div = document.createElement("div");

    div.className = "task";

    div.innerHTML = `
      <div>
        <h3>${task.name}</h3>
        <p>${task.description}</p>
      </div>

      <button 
        class="deleteBtn"
        onclick="deleteTask(${task.id})"
      >
        Delete
      </button>
    `;

    tasksList.appendChild(div);

  });

}


// Add Task
taskForm.addEventListener("submit", function(e){

  e.preventDefault();

  const name = taskName.value.trim();
  const description = taskDesc.value.trim();

  if(name === "") return;

  tasks.push({
    id:Date.now(),
    name:name,
    description:description
  });

  saveTasks();

  renderTasks();

  taskForm.reset();

});


// Delete Task
function deleteTask(id){

  tasks = tasks.filter(task => task.id !== id);

  saveTasks();

  renderTasks();

}


// Search Task
filterInput.addEventListener("input", () => {

  const value = filterInput.value.toLowerCase();

  const filtered = tasks.filter(task =>

    task.name.toLowerCase().includes(value) ||

    task.description.toLowerCase().includes(value)

  );

  renderTasks(filtered);

});


// Show All
document.getElementById("showAllBtn")
.addEventListener("click", () => {

  filterInput.value = "";

  renderTasks();

});


// Weather Function
async function getWeather(city){

  weatherResult.innerHTML = "Loading...";

  try{

    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
    );

    const geoData = await geoResponse.json();

    if(!geoData.results || geoData.results.length === 0){

      weatherResult.innerHTML = "City not found";

      return;
    }

    const place = geoData.results[0];

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current_weather=true`
    );

    const weatherData = await weatherResponse.json();

    weatherResult.innerHTML = `
      <h3>${place.name}</h3>

      <p>
        🌡 Temperature :
        ${weatherData.current_weather.temperature} °C
      </p>

      <p>
        💨 Wind Speed :
        ${weatherData.current_weather.windspeed} km/h
      </p>
    `;

  }

  catch(error){

    weatherResult.innerHTML = "Unable to fetch weather";

  }

}


// Weather Button
getWeatherBtn.addEventListener("click", () => {

  const city = cityInput.value.trim();

  if(city !== ""){

    getWeather(city);

  }

});


// Initial Load
document.addEventListener("DOMContentLoaded", () => {

  loadTasks();

  renderTasks();

});


// Global Access
window.deleteTask = deleteTask;