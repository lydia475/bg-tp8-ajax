// Appelée par onclick du bouton (ch.8, slides 45 et 71)
function getData() {

    // la logique AJAX (ch.8, slide 43 : XMLHttpRequest + JavaScript + DOM)
    // Etape 1: J'instancie l'objet XMLHttpRequest (voir slide 46)
    httpRequest = new XMLHttpRequest();

    // Etape 2: Je paramètre ma requête HTTP ((ch.8, slide 73)
    httpRequest.open("GET", "/getData");

    // Etape 3: Préciser quoi faire une fois que la réponse arrive (ch.8, slide 74)
    httpRequest.onreadystatechange = doAfficherData;

    // Etape 4: Envoyer la requête (ch.8, slide 75)
    httpRequest.send();
}

function doAfficherData() {
    // Etape 1: Je vérifie que ma requête est satisfaite entièrement (ch.8, slide 77)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Etape 2: Traiter la réponse (ch.8, slide 78)
        if (httpRequest.status === 200) {

            // Etape 3: Extraire le contenu de la réponse (JSON) (ch.8, slide 79)
            reponse = httpRequest.responseText;

            // Etape 4: Parser JSON en Tableau JS nommé persons (voir slide 60)
            persons = JSON.parse(reponse);

            table = createTable();

            // Etape 6: Parcourir le tableau persons, et insérer autant de lignes tr avec les données de persons (voir slide 80)
            for (person of persons) {
                insertRow(person, table);
            }
            // Ajout du tableau à la fin du body (cours JS, slide 98)
            document.body.append(table);
        } else {
            alert('Petit soucis');
        }
    }
}

function createTable() {
    // Si oui, le supprimer (cours JS, slide 100)
    if (typeof table !== 'undefined')
        table.remove();

    // Création d'un tableau (cours JS, slide 104)
    table = document.createElement("table");
    table.setAttribute("border", 1);   // (cours JS, slide 107)

    row = document.createElement("tr");

    th_id = document.createElement("th");
    th_nom = document.createElement("th");
    th_prenom = document.createElement("th");
    th_points = document.createElement("th");

    // Contenu en texte simple (cours JS, slide 91)
    th_id.innerText = "Id";
    th_nom.innerText = "Nom";
    th_prenom.innerText = "Prénom";
    th_points.innerText = "Points";

    row.append(th_id);
    row.append(th_nom);
    row.append(th_prenom);
    row.append(th_points);
    table.append(row);

    return table;
}

function insertRow(person, table) {
    // Création d'une ligne
    row = document.createElement("tr");

    // Création des colonnes(cours JS, slide 104)
    td_id = document.createElement("td");
    td_nom = document.createElement("td");
    td_prenom = document.createElement("td");
    td_points = document.createElement("td");

    td_id.innerText = person["id"];
    td_nom.innerText = person["nom"];
    td_prenom.innerText = person["prenom"];
    td_points.innerText = person["points"];
 // Ajout des colonnes à la ligne (cours JS, slide 98)
    row.append(td_id);
    row.append(td_nom);
    row.append(td_prenom);
    row.append(td_points);
// Ajout de la ligne au tableau (cours JS, slide 98)
    table.append(row);
}