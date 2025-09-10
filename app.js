const { useState } = React;

function WorkoutApp() {
  const [days, setDays] = useState([
    {
      name: "Upper A",
      exercises: [
        { name: "Seated Flat Chest Press", kg: 35, reps: 8, sets: [8, 8, 8] },
        { name: "Seated Row", kg: 62, reps: 8, sets: [8, 8, 8] },
      ],
    },
    {
      name: "Upper B",
      exercises: [
        { name: "Pec Fly", kg: 57, reps: 10, sets: [10, 10, 10] },
        { name: "Incline DB Press", kg: 38, reps: 8, sets: [8, 8, 8] },
      ],
    },
  ]);

  const [progressionToggle, setProgressionToggle] = useState(2); // 2 → næste gang 3

  // 🔹 Synkroniser alle øvelser med samme navn
  const syncExercises = (updatedDays, name, field, value) => {
    updatedDays.forEach((day) => {
      day.exercises.forEach((ex) => {
        if (ex.name === name) {
          ex[field] = value;
        }
      });
    });
  };

  // 🔹 Tjek om øvelse skal have progression
  const checkProgression = (updatedDays, ex) => {
    if (ex.sets.length > 0 && ex.sets.every((s) => s === ex.reps)) {
      const nextKg = ex.kg + progressionToggle;
      syncExercises(updatedDays, ex.name, "kg", nextKg);

      // Skift toggle 2 ↔ 3
      setProgressionToggle(progressionToggle === 2 ? 3 : 2);
    }
  };

  // 🔹 Tilføj dag
  const addDay = () => {
    setDays([...days, { name: "Ny dag", exercises: [] }]);
  };

  // 🔹 Fjern dag
  const removeDay = (dayIndex) => {
    const updatedDays = days.filter((_, i) => i !== dayIndex);
    setDays(updatedDays);
  };

  // 🔹 Tilføj øvelse
  const addExercise = (dayIndex) => {
    const updatedDays = [...days];
    updatedDays[dayIndex].exercises.push({
      name: "Ny øvelse",
      kg: 0,
      reps: 8,
      sets: [0],
    });
    setDays(updatedDays);
  };

  // 🔹 Fjern øvelse
  const removeExercise = (dayIndex, exIndex) => {
    const updatedDays = [...days];
    updatedDays[dayIndex].exercises.splice(exIndex, 1);
    setDays(updatedDays);
  };

  // 🔹 Opdater felt (og synkroniser hvis navnet matcher)
  const updateExercise = (dayIndex, exIndex, field, value) => {
    const updatedDays = [...days];
    const ex = updatedDays[dayIndex].exercises[exIndex];
    const exName = ex.name;

    ex[field] = value;

    if (field !== "name") {
      syncExercises(updatedDays, exName, field, value);
    }

    // Tjek progression når reps ændres
    if (field === "sets" || field === "reps") {
      checkProgression(updatedDays, ex);
    }

    setDays(updatedDays);
  };

  // 🔹 Tilføj set
  const addSet = (dayIndex, exIndex) => {
    const updatedDays = [...days];
    const ex = updatedDays[dayIndex].exercises[exIndex];
    ex.sets.push(ex.reps);
    syncExercises(updatedDays, ex.name, "sets", ex.sets);
    checkProgression(updatedDays, ex);
    setDays(updatedDays);
  };

  // 🔹 Fjern set
  const removeSet = (dayIndex, exIndex, setIndex) => {
    const updatedDays = [...days];
    updatedDays[dayIndex].exercises[exIndex].sets.splice(setIndex, 1);
    setDays(updatedDays);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Workout Tracker 💪</h1>

      {days.map((day, dayIndex) => (
        <div
          key={dayIndex}
          className="bg-gray-800 p-4 rounded-xl mb-6 shadow-lg"
        >
          {/* Dag header */}
          <div className="flex justify-between items-center mb-2">
            <input
              type="text"
              value={day.name}
              onChange={(e) => {
                const updated = [...days];
                updated[dayIndex].name = e.target.value;
                setDays(updated);
              }}
              className="bg-transparent border-b border-gray-600 focus:outline-none text-xl font-semibold"
            />
            <div className="flex gap-2">
              <button
                onClick={() => addExercise(dayIndex)}
                className="bg-blue-600 px-2 py-1 rounded text-sm"
              >
                + Øvelse
              </button>
              <button
                onClick={() => removeDay(dayIndex)}
                className="bg-red-600 px-2 py-1 rounded text-sm"
              >
                🗑 Dag
              </button>
            </div>
          </div>

          {/* Øvelser */}
          {day.exercises.map((ex, exIndex) => (
            <div
              key={exIndex}
              className="bg-gray-700 p-3 rounded mb-3 flex flex-col gap-2"
            >
              <div className="flex justify-between items-center">
                <input
                  type="text"
                  value={ex.name}
                  onChange={(e) =>
                    updateExercise(dayIndex, exIndex, "name", e.target.value)
                  }
                  className="bg-transparent border-b border-gray-500 focus:outline-none font-medium flex-1"
                />
                <button
                  onClick={() => removeExercise(dayIndex, exIndex)}
                  className="bg-red-500 px-2 py-1 rounded text-sm ml-2"
                >
                  🗑
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="number"
                  value={ex.kg}
                  onChange={(e) =>
                    updateExercise(dayIndex, exIndex, "kg", Number(e.target.value))
                  }
                  className="w-16 bg-gray-600 rounded px-2"
                />
                <span>kg</span>

                <input
                  type="number"
                  value={ex.reps}
                  onChange={(e) =>
                    updateExercise(dayIndex, exIndex, "reps", Number(e.target.value))
                  }
                  className="w-12 bg-gray-600 rounded px-2"
                />
                <span>reps</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {ex.sets.map((s, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <input
                      type="number"
                      value={s}
                      onChange={(e) => {
                        const updatedDays = [...days];
                        updatedDays[dayIndex].exercises[exIndex].sets[i] =
                          Number(e.target.value);
                        syncExercises(
                          updatedDays,
                          ex.name,
                          "sets",
                          updatedDays[dayIndex].exercises[exIndex].sets
                        );
                        checkProgression(
                          updatedDays,
                          updatedDays[dayIndex].exercises[exIndex]
                        );
                        setDays(updatedDays);
                      }}
                      className="w-12 bg-gray-500 rounded px-2"
                    />
                    <button
                      onClick={() => removeSet(dayIndex, exIndex, i)}
                      className="bg-red-500 px-1 rounded text-xs"
                    >
                      🗑
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => addSet(dayIndex, exIndex)}
                  className="bg-green-600 px-2 rounded text-sm"
                >
                  + Set
                </button>
              </div>
            </div>
          ))}
        </div>
      ))}

      <button
        onClick={addDay}
        className="bg-purple-600 px-4 py-2 rounded font-semibold"
      >
        + Dag
      </button>
    </div>
  );
}

ReactDOM.render(<WorkoutApp />, document.getElementById("root"));
