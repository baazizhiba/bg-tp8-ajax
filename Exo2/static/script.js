// Variables globales
var httpRequest;
var table;

function getData() {
    // Etape 1 : créer l'objet XMLHttpRequest (cours ch8, slide 72)
    httpRequest = new XMLHttpRequest();
    // Etape 2 : requête GET vers /getData (cours ch8, slide 73)
    httpRequest.open('GET', '/getData');
    // Etape 3 : fonction à exécuter à la réponse (cours ch8, slide 74)
    httpRequest.onreadystatechange = doAfficherData;
    // Etape 4 : envoyer la requête (cours ch8, slide 75)
    httpRequest.send();
}

// Exécutée quand la réponse arrive (cours ch8, slide 76)
function doAfficherData() {
    // La requête est terminée ? (cours ch8, slide 77)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        // Code 200 = succès (cours ch8, slide 78)
        if (httpRequest.status === 200) {
            // Texte JSON puis tableau JavaScript (cours ch8, slide 79)
            var reponse = httpRequest.responseText;
            var persons = JSON.parse(reponse);

            table = createTable();
            // Une ligne par personne (cours ch8, slide 79)
            for (var person of persons) {
                insertRow(person, table);
            }
            document.body.append(table);
        } else {
            alert('Petit soucis');
        }
    }
}

// Cree le tableau et son en-tete (cours ch8, slide 80)
function createTable() {
    // Supprimer l'ancien tableau pour eviter les doublons
    if (typeof table !== 'undefined') {
        table.remove();
    }

    table = document.createElement("table");
    table.setAttribute("border", 1);

    var row = document.createElement("tr");
    var th_id = document.createElement("th");
    var th_nom = document.createElement("th");
    var th_prenom = document.createElement("th");
    var th_points = document.createElement("th");

    th_id.innerText = "Id";
    th_nom.innerText = "Nom";
    th_prenom.innerText = "Prénom";
    th_points.innerText = "Points";

    row.append(th_id, th_nom, th_prenom, th_points);
    table.append(row);
    return table;
}

// Ajoute une personne dans le tableau (cours ch8, slide 80)
function insertRow(person, table) {
    var row = document.createElement("tr");
    var td_id = document.createElement("td");
    var td_nom = document.createElement("td");
    var td_prenom = document.createElement("td");
    var td_points = document.createElement("td");

    td_id.innerText = person["id"];
    td_nom.innerText = person["nom"];
    td_prenom.innerText = person["prenom"];
    td_points.innerText = person["points"];

    row.append(td_id, td_nom, td_prenom, td_points);
    table.append(row);
}
