const submit_btn = document.getElementById("submit_btn");
const state_select = document.getElementById("state_select");
let interval = null //for controlling the interval Globaly


function save(newEntry){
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
}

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

function change(id, cha) {
    fetch("http://127.0.0.1:5000/change", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            id: id,
            change: cha
        })
    })
    .then(res => res.json())
    .then(res => console.log(res))
    .catch(err => console.error(err));
}

function start_timer(time, btn_id, label) {
    console.log(time)
    console.log(btn_id)
    btn_id.textContent = "Stop";
    btn_id.style.background ="linear-gradient(135deg, #ef4444, #dc2626)";

    interval = setInterval(() => {
        time++;
        label.textContent = time+ " min";
        
    }, 600); // 60000 ms = 1 Minute
}

function stop_timer(time, btn_id, label, id){
    clearInterval(interval);
    btn_id.textContent = "Practice!";
    btn_id.style.background ="linear-gradient(135deg, #3b82f6, #6366f1)";

    console.log(parseInt(label.textContent));
    change(id, parseInt(label.textContent));
    
}

function uploadFile(id, fileInput) {
    const file = fileInput.files[0];

    const formData = new FormData();
    formData.append("file", file);
    formData.append("id", id); // 🔥 ID hier rein!

    fetch("http://127.0.0.1:5000/upload", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        console.log(data);

        const url = `http://127.0.0.1:5000/files/${data.file}`;
        showPDF(url);
    });

    load();
}

function loadCard(item){
    const card = document.createElement("div");
            card.className = "card";

            const minutes = item.practice_time;
            
               
            card.innerHTML = `
                <h4>${item.title}</h4>
                <p>Level: ${item.difficulty}</p>
                <p>State: ${item.state}</p>
            `;

            if (item.file === ""){ //if the entry has no file linked to it then give the option to link one
                const fileInput = document.createElement("input");
                fileInput.type = "file";
                fileInput.accept = "application/pdf";
                const upload_btn = document.createElement("button");
                upload_btn.textContent = "Upload";

                upload_btn.addEventListener("click", () => {
                    uploadFile(item.id, fileInput);
                });
                card.appendChild(fileInput);
                card.appendChild(upload_btn);
            }else{ //if the entry has an file then make it viewable
                console.log("");
                const linkA = document.createElement("a");
                const link_btn = document.createElement("button");
                link_btn.textContent = "View"; 
            

                linkA.href = `http://127.0.0.1:5000/files/${item.file}`;
                linkA.target = "_blank";
                linkA.appendChild(link_btn);

                card.appendChild(linkA);
            }
            const time_label = document.createElement("h5");
            time_label.textContent = minutes + " min";

            const timer_btn = document.createElement("button");
            timer_btn.textContent = "Practice!";

            timer_btn.addEventListener("click", () => {
                if (timer_btn.textContent === "Practice!") {
                    start_timer(minutes, timer_btn, time_label)
                }else{
                    stop_timer(minutes, timer_btn, time_label, item.id)
                }
            });


            const button = document.createElement("button"); //lösch button für jede karte 
            button.textContent = "X";
            

            button.addEventListener("click", () => {
                 del(item.id);
            });   
            card.appendChild(time_label);
            card.appendChild(timer_btn);
            card.appendChild(button);
            grid.appendChild(card);
}

function load(){

    fetch("http://127.0.0.1:5000/view")
    .then(res => res.json())
    .then(data => {
        const grid = document.getElementById("grid");
        grid.innerHTML = "";
       
        data.forEach(item => {
            if (item.state === state_select.value || state_select.value === "All"){
                loadCard(item)
            }else{

            }
           
        });
    })
    .catch(err => console.error("Fehler:", err));
}


submit_btn.addEventListener("click", (event) => {
   const title_input = document.getElementById("title_input");
   const dif_input = document.getElementById("dif_input");
   const time_input = document.getElementById("time_input");
   const state_input = document.getElementById("state_input");
   
   let title = title_input.value;
   let dif = dif_input.value;
   let time = time_input.value;
   let state = state_input.value;
   const newEntry = {
    title: title,
    difficulty: dif,
    practice_time: time,
    state: state,
    file: ""
   };

   console.log(newEntry);
   save(newEntry)

   load();
 })

 
state_select.addEventListener("change", (event) => { 
    load();

 })
 load();