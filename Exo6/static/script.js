// Variables globales
let persons = [];       // tableau JS des personnes [Cours ch8, slide 64]
let lignes = 0;
let total_points = 0;
let httpRequest;

// Bouton Actualiser [Cours ch8, slide 71]
function actualiser() {
    getPersons();
}

function getPersons() {
    // Etape 1 : instancier XMLHttpRequest [Cours ch8, slide 72]
    httpRequest = new XMLHttpRequest();
    // Etape 2 : paramétrer la requête avec open() [Cours ch8, slide 73]
    httpRequest.open('GET', '/api/persons');
    // Etape 3 : fonction à appeler quand la réponse arrive [Cours ch8, slide 74]
    httpRequest.onreadystatechange = doAfficherPersons;
    // Etape 4 : envoyer avec send() [Cours ch8, slide 75]
    httpRequest.send();
}

// Traitement de la réponse [Cours ch8, slide 76]
function doAfficherPersons() {
    // La requête est-elle terminée ? readyState [Cours ch8, slide 77]
    if (httpRequest.readyState !== XMLHttpRequest.DONE) return;
    // Code HTTP de la réponse : status [Cours ch8, slide 78]
    if (httpRequest.status !== 200) {
        alert('Petit soucis');
        return;
    }
    // Vider les lignes. Array.from : copie, sinon une ligne sur deux reste
    const table = document.getElementsByTagName("table")[0];
    for (const row of Array.from(table.getElementsByClassName("row"))) {
        row.remove();
    }
    lignes = 0;
    total_points = 0;
    // Contenu texte de la réponse : responseText [Cours ch8, slide 79]
    // puis parser le JSON en tableau [Cours ch8, slides 60-62]
    persons = JSON.parse(httpRequest.responseText);
    // Parcourir persons[] et insérer les lignes tr [Cours ch8, slide 65]
    for (const person of persons) {
        doInsert(person.id, person.nom, person.prenom, person.points);
    }
    update_summary();
}

// Compteurs + ajout d'une ligne (TP8, slide 52)
function doInsert(id, nom, prenom, points) {
    lignes++;
    total_points += points;
    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

// Manipulation du DOM [Cours ch8, slide 43]
function doInsertRowTable(id, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];
    const row = document.createElement("tr");
    row.className = "row";
    for (const valeur of [id, nom, prenom, points]) {
        const col = document.createElement("td");
        col.innerText = valeur;
        row.append(col);
    }
    const col5 = document.createElement("td");   // case à cocher
    const chk = document.createElement("input");
    chk.type = "checkbox";
    col5.append(chk);
    row.append(col5);
    const col6 = document.createElement("td");   // bouton Edit (TP8, slide 74)
    const btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit";
    btnEdit.onclick = function () { editRow(btnEdit); };
    col6.append(btnEdit);
    row.append(col6);
    table.tBodies[0].append(row);
}

function update_summary() {
    document.getElementById("p2").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Total point(s)= " + total_points;
}

// Ajout en AJAX : insertion sans rechargement [Cours ch8, slides 23-25]
function doNewData() {
    const elt_nom = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");
    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);
    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
        return;
    }
    const req = new XMLHttpRequest();            // [Cours ch8, slide 72]
    req.open("POST", "/api/persons");            // POST = INSERT [slide 121]
    req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    req.onreadystatechange = function () {       // [Cours ch8, slide 74]
        if (req.readyState === XMLHttpRequest.DONE && req.status === 201) {  // 201 [slide 122]
            const id = JSON.parse(req.responseText)[0].id;
            doInsert(id, nom, prenom, points);
            persons.push({ id, nom, prenom, points });
        }
    };
    // Données envoyées dans le corps avec send(data) [Cours ch8, slide 75]
    req.send("valNom=" + encodeURIComponent(nom) +
             "&valPrenom=" + encodeURIComponent(prenom) +
             "&valPoints=" + points);
    elt_nom.value = elt_prenom.value = elt_points.value = "";
}

// Affiche persons[] dans la console
function consoleTableau() {
    console.log(persons);
}

// Supprime les lignes cochées : page ET base de données (TP8, slide 70)
function deleteRow() {
    if (!confirm('Voulez-vous vraiment supprimer les lignes ?')) return;
    const rows = document.getElementsByClassName("row");
    let i = 0;
    while (i < rows.length) {
        if (rows[i].childNodes[4].firstChild.checked) {
            total_points -= Number(rows[i].childNodes[3].innerText);
            deletePerson(parseInt(rows[i].childNodes[0].innerText));
            rows[i].remove();
            persons.splice(i, 1);
            lignes--;
        } else {
            i++;   // on avance seulement si rien n'a été supprimé
        }
    }
    update_summary();
}

// Requête DELETE /api/persons/<id> [Cours ch8, slides 121 et 128]
function deletePerson(id) {
    const req = new XMLHttpRequest();          // [slide 72]
    req.open('DELETE', '/api/persons/' + id);  // [slide 73]
    req.send();                                // [slide 75]
}

// Remplit le formulaire d'édition avec la ligne choisie (TP8, slide 77)
function editRow(btnEdit) {
    document.getElementById("form_edit_container").hidden = false;
    document.getElementById("form_container").hidden = true;
    const tr = btnEdit.parentNode.parentNode;   // bouton -> td -> tr
    const champs = ["id", "nom", "prenom", "points"];
    champs.forEach(function (champ, i) {
        document.getElementById("form_edit_" + champ).value = tr.childNodes[i].innerText;
    });
}

// Revient au formulaire d'ajout (TP8, slide 80)
function annulerEdit() {
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}

// Envoie la modification : PUT = UPDATE [Cours ch8, slides 121 et 127]
function doEditData() {
    const id = document.getElementById("form_edit_id").value;
    const nom = document.getElementById("form_edit_nom").value;
    const prenom = document.getElementById("form_edit_prenom").value;
    const points = parseInt(document.getElementById("form_edit_points").value);
    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
        return;
    }
    const req = new XMLHttpRequest();          // [slide 72]
    req.open("PUT", "/api/persons/" + id);     // [slide 73]
    req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
    req.onreadystatechange = function () {     // [slide 74]
        // Recharger une seule fois, quand tout est terminé [slides 77-78]
        if (req.readyState === XMLHttpRequest.DONE && req.status === 200) {
            actualiser();
        }
    };
    req.send("valNom=" + encodeURIComponent(nom) +   // [slide 75]
             "&valPrenom=" + encodeURIComponent(prenom) +
             "&valPoints=" + points);
    annulerEdit();
}

// Affichage automatique à l'ouverture de la page (TP8, slide 58)
function init() {
    getPersons();
}
init();
