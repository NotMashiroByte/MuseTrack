const submit_btn = document.getElementById("submit_btn");

function del(id){
    fetch("http://127.0.0.1:5000/del", { //Example Adress
    method: "POST",
    headers: {
        "Content-Type": "application/json"  
    },
    body: JSON.stringify(id)  // JS Objekt → JSON String
   })
   .then(res => res.json())
   .then(res => console.log(res))
}

function load(){
    fetch("http://127.0.0.1:5000/view")
    .then(res => res.json())
    .then(data => {
        const grid = document.getElementById("grid");
        grid.innerHTML = "";

        data.forEach(item => {
            const card = document.createElement("div");
            card.className = "card";

            const minutes = item.practice_time 
                ? (item.practice_time / 60).toFixed(1)
                : 0;

            card.innerHTML = `
                <h4>${item.title}</h4>
                <p>Level: ${item.difficulty}</p>
                <p>Time spent: ${minutes} min</p>
                
            `;

            const button = document.createElement("button"); //lösch button für jede karte 
            button.textContent = "X";

            button.addEventListener("click", () => {
                 del(item.id);
            });   

            card.appendChild(button);
            grid.appendChild(card);
        });
    })
    .catch(err => console.error("Fehler:", err));
}


submit_btn.addEventListener("click", (event) => {
   const title_input = document.getElementById("title_input");
   const dif_input = document.getElementById("dif_input");
   const time_input = document.getElementById("time_input");
   
   let title = title_input.value;
   let dif = dif_input.value;
   let time = time_input.value * 60;
   const newEntry = {
    title: title,
    difficulty: dif,
    practice_time: time
   };

   console.log(newEntry);
   fetch("http://127.0.0.1:5000/add", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"  // sehr wichtig!
    },
    body: JSON.stringify(newEntry)  // JS Objekt → JSON String
   })
   .then(res => res.json())
   .then(res => console.log(res))
   .catch(err => console.error(err));

   load();
 })

 load();