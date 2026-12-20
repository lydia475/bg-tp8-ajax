"use strict"; // Mode strict obligatoire (slide 51)

// Déclaration et initialisation des variables globales (slide 50, 51 ; TP slide 50)
let lignes = 0;
let total_points = 0;

// Tableau d'objets "persons" : rempli avec les données du serveur (TP slide 50)
let persons = [];

// Variable globale pour la requête AJAX (déclarée à cause du mode strict ; slide 51, TP slide 46)
let httpRequest;


// Fonction d'initialisation : récupère les données du serveur dès l'ouverture de la page (TP slides 57, 58)
function init() {
    getPersons(); // (TP slide 49)
}

// Fonction appelée au clic sur le bouton "Actualiser" (TP slide 48 ; slide 135, 136)
function actualiser() {
    // getPersons va récupérer les données du Serveur (TP slide 49)
    getPersons();
}

// Requête AJAX GET pour récupérer les personnes (TP slide 49)
function getPersons() {
    httpRequest = new XMLHttpRequest();                  // (voir slide 46)
    httpRequest.open('GET', '/api/persons');             // (voir slide 73)
    httpRequest.onreadystatechange = doAfficherPersons;  // (voir slide 74)
    httpRequest.send();                                  // (voir slide 75)
}

// Ce que je fais quand la réponse arrive (TP slide 50)
function doAfficherPersons() {
    // Vider les lignes du tableau (sans l'entête) pour éviter l'accumulation (TP slide 55)
    const rows = document.querySelectorAll("table tbody tr"); // (slide 76, 77)
    for (let row of rows) { // boucle for...of (slide 44)
        row.remove(); // Supprimer la ligne du DOM (slide 99, 100)
    }

    // Réinitialiser les compteurs (TP slide 55)
    lignes = 0;
    total_points = 0;

    // Etape 1: Je vérifie que ma requête est satisfaite entièrement (voir slide 77)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Etape 2: Traiter la réponse (voir slide 78)
        if (httpRequest.status === 200) {

            // Etape 3: Extraire le contenu de la réponse (JSON) (voir slide 79)
            const reponse = httpRequest.responseText;

            // Etape 4: Parser JSON en Tableau JS (voir slide 60 ; slide 79)
            persons = JSON.parse(reponse);

            // Etape 5: Parcourir le tableau et mettre à jour le DOM (voir slide 80)
            for (let p of persons) {
                // Boucle for...of (slide 44) ; on passe maintenant 4 paramètres, dont l'id (TP slide 50)
                doInsert(p.id, p.nom, p.prenom, p.points); // (slide 45, TP slide 52)
            }
            update_summary(); // pour afficher 0 ligne(s) si la table est vide (slide 45, 75, 76, 77, 90, 91)
        } else {
            // Données non reçues
            window.alert('Petit soucis'); // alert() (slide 116)
        }
    }
}

/**
 * Fonction appelée lors du clic sur le bouton "Ajouter"  (slide 135; 136)
 * Modifiée pour envoyer aussi les données à la BD avec une requête POST (TP slides 62, 63)
 */
function doNewData() {
    const elt_nom = document.querySelector("#form_nom"); // (slide 75, 76, 77)
    const elt_prenom = document.querySelector("#form_prenom"); // (slide 75, 76, 77)
    const elt_points = document.querySelector("#form_points"); // (slide 75, 76, 77)

    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    // Condition if ...else (slide 42)
    if (nom.trim() === "" || prenom.trim() === "" || Number.isNaN(points)) {
        window.alert("Formulaire incomplet !"); // alert() (slide 116)
    } else {
        // Requête AJAX POST pour insérer dans la BD (TP slide 63 ; slides 46, 73, 74, 75)
        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "api/persons");
        // Préciser le type de contenu à envoyer : ici, c'est un formulaire (TP slide 63)
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Fonction anonyme définie directement dans onreadystatechange (TP slide 63 ; slide 74)
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) { // (slides 77, 78 ; TP slide 63)
                const resp = JSON.parse(httpRequest.response); // (slide 60, 79)
                // Le serveur retourne l'id de la ligne créée (TP slide 63)
                const id = resp[0]["id"];
                doInsert(id, nom, prenom, points); // (slide 45, TP slide 52)
                persons.push({ id: id, nom: nom, prenom: prenom, points: points }); // (TP slide 50, 63)
            }
        };

        const data = "valNom=" + nom
                   + "&valPrenom=" + prenom
                   + "&valPoints=" + points; // (TP slide 63)

        httpRequest.send(data); // (slide 75 ; TP slide 63)

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}

/**
 * Fonction gérant l'incrémentation des lignes, le calcul des points et l'appel de la mise à jour (slide 45)
 * Modifiée : ajout du paramètre id (TP slide 52)
 */
function doInsert(id, nom, prenom, points) {
    lignes++;
    // let num = lignes;  // ne sert plus : on affiche l'id de la BD (TP slide 52)

    total_points += points;
    doInsertRowTable(id, nom, prenom, points);   // on passe l'id en paramètre (slide 104, TP slide 52, 74)
    update_summary(); // (slide 45)
}

function update_summary() {
    // Retrouver les éléments par identifiant avec un sélecteur CSS (slide 75, 76, 77)
    const element_lignes = document.querySelector("#p1");
    const element_points = document.querySelector("#p3");
    // innerText : contenu texte de l'élément (slide 90, 91)
    element_lignes.innerText = lignes + " ligne(s)";
    element_points.innerText = "Total point(s) = " + total_points;
}

/**
 * Fonction d'insertion physique d'une ligne dans le DOM (slide 104)
 * (le premier paramètre est maintenant l'id de la personne)
 * Modifiée : ajout d'une 6ème colonne avec le bouton Edit (TP slide 74)
 */
function doInsertRowTable(num, nom, prenom, points) {
    const tableBody = document.querySelector("table tbody"); // (slide 75, 76, 77)
    // Créer un élément HTML à partir de zéro (slide 104)
    const row = document.createElement("tr");

    const col1 = document.createElement("td"); // (slide 104)
    const col2 = document.createElement("td"); // (slide 104)
    const col3 = document.createElement("td"); // (slide 104)
    const col4 = document.createElement("td"); // (slide 104)
    const col5 = document.createElement("td"); // (slide 104)
    const col6 = document.createElement("td");   // 6ème colonne (TP slide 74 ; slide 104)
    // innerText : contenu texte de l'élément (slide 90, 91)
    col1.innerText = num;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;
    // CreateElements (slide 104)
    const checkbox = document.createElement("input");
    checkbox.setAttribute("type", "checkbox"); // (slide 104)
    // appendChild : ajoute un élément enfant à la fin (slide 103, 104)
    col5.appendChild(checkbox);

    // Créer le bouton Edit (TP slide 74 ; slide 104)
    const btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit"; // Remplir son texte (slide 90, 91 ; TP slide 74)
    btnEdit.onclick = function () { // Lui associer un événement onclick (TP slide 74, 77)
        editRow(btnEdit); // Appeler une fonction editRow(btnEdit) (TP slide 74, 77)
                          // On lui passera le bouton lui même en paramètre
                          // afin que l'on puisse remonter au parent (parentNode) et lire les autres colonnes
    };
    col6.append(btnEdit); // (slide 98 ; TP slide 74)

    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
    col6.setAttribute("class", "col_edit"); // (TP slide 74)
    // append() : manière simple de rajouter à la fin, accepte plusieurs éléments (slide 98)
    row.append(col1, col2, col3, col4, col5, col6);
    tableBody.append(row); // (slide 98)
}

/**
 * Fonction associée au bouton "Supprimer" pour effacer les lignes sélectionnées (slide 135, 136)
 * Modifiée : suppression aussi dans la BD avec deletePerson(id) (TP slide 70)
 */
function deleteRow() {

    if (lignes === 0) { // (slide 42)
        window.alert("Le tableau est vide !"); // alert() (slide 116)
        return;
    }

    // querySelectorAll retourne toujours une collection d'éléments (slide 76, 77)
    const rows = document.querySelectorAll("table tbody tr");
    const checkedBoxes = document.querySelectorAll("table tbody td.col_chkbox input[type='checkbox']:checked"); // (slide 76, 77)

    if (checkedBoxes.length === 0) { // (slide 42)
        window.alert("Sélectionnez au moins une ligne !"); // alerte() (slide 116)
        return;
    }


    const confirmation = window.confirm("Voulez-vous vraiment supprimer les lignes sélectionnées ?"); // (slide 116)
    if (!confirmation) { // (slide 42)
        return;
    }

    // Boucle for (slide 44)
    for (let i = rows.length - 1; i >= 0; i--) {
        const row = rows[i];
        const checkbox = row.querySelector("td.col_chkbox input[type='checkbox']"); // (slide 75, 76, 77)

        if (checkbox && checkbox.checked) { // (slide 42)
            const points = parseInt(row.cells[3].innerText); // (slide 90, 91)

            total_points -= points;
            lignes--;

            // Récupérer la valeur de la première colonne (id) (TP slide 70)
            const id = parseInt(row.cells[0].innerText); // (slide 90, 91 ; TP slide 70)
            deletePerson(id); // On met la logique AJAX dans deletePerson(id) (TP slide 70)

            persons.splice(i, 1); // (TP slide 50, 70)

            // Supprimer la ligne du DOM (slide 99, 100)
            row.remove();
        }
    }

    // (La renumérotation 1, 2, 3... est supprimée : la colonne N° affiche maintenant l'id de la BD ; TP slide 52, 70)

    window.alert("Ligne(s) supprimée(s) avec succès !");   // (TP slide 70 ; slide 116)

    // Mettre à jour le résumé (slide 45)
    update_summary();
}

// Requête AJAX DELETE pour supprimer une personne de la BD (TP slide 70 ; slides 46, 73, 75)
function deletePerson(id) {
    httpRequest = new XMLHttpRequest();
    httpRequest.open('DELETE', '/api/persons/' + id);
    httpRequest.send();
}

/**
 * Fonction associée au bouton "Console Tableau" (slide 135 , 136)
 */
function consoleTableau() {
    console.table(persons); // (TP slide 50)
}

// Fonction associée à chaque bouton Edit d'une ligne (TP slide 77)
function editRow(btnEdit) {

    // Afficher le formulaire d'édition (TP slide 77)
    document.getElementById("form_edit_container").hidden = false; // (slide 75 ; TP slide 77)
    // Cacher le formulaire d'ajout (TP slide 77)
    document.getElementById("form_container").hidden = true; // (slide 75 ; TP slide 77)

    // Récupérer la ligne tr, en naviguant dans les parents de btnEdit (TP slide 77)
    const tr = btnEdit.parentNode.parentNode;

    // Récupérer les valeurs des colonnes en naviguant dans les childNodes (TP slide 77)
    const td_id = tr.childNodes[0];
    const td_nom = tr.childNodes[1];
    const td_prenom = tr.childNodes[2];
    const td_points = tr.childNodes[3];

    // Récupérer les champs du formulaire d'édition (TP slide 77 ; slide 75)
    const elt_id = document.getElementById("form_edit_id");
    const elt_nom = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Remplir le formulaire d'édition avec les valeurs des colonnes à éditer (TP slide 77 ; slide 90, 91)
    elt_id.value = td_id.innerText;
    elt_nom.value = td_nom.innerText;
    elt_prenom.value = td_prenom.innerText;
    elt_points.value = td_points.innerText;
}

// Bouton Annuler : revenir à l'état initial (TP slide 80 ; slide 75)
function annulerEdit() {
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}

// Bouton Edit du formulaire d'édition : requête PUT (TP slide 83)
function doEditData() {
    // Récupérer les champs du formulaire d'édition (TP slide 83 ; slide 75)
    const elt_id = document.getElementById("form_edit_id");
    const elt_nom = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Récupérer leur valeur (TP slide 83)
    const id = elt_id.value;
    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom.trim() === "" || prenom.trim() === "" || Number.isNaN(points)) { // (slide 42)
        window.alert("Formulaire incomplet !"); // (slide 116)
    } else {
        // Si les champs sont bien remplis
        // Envoyer la requête PUT avec les valeurs récupérées (suivant AJAX) (TP slide 83 ; slides 46, 73, 74, 75)
        httpRequest = new XMLHttpRequest();
        httpRequest.open("PUT", "api/persons/" + id);
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded"); // (TP slide 63, 83)

        // Une fois la requête exécutée, j'appelle la fonction actualiser (pour recharger les données) (TP slide 83 ; TP slide 48, slide 74)
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4) {   // on attend la fin de la requête avant d'actualiser (slide 77 ; TP slide 83)
                actualiser();
            }
        };

        const data = "valNom=" + nom
                   + "&valPrenom=" + prenom
                   + "&valPoints=" + points; // (TP slide 83)

        httpRequest.send(data); // (slide 75 ; TP slide 83)

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        // Je masque à nouveau le formulaire d'édition (TP slide 83 ; slide 75)
        document.getElementById("form_edit_container").hidden = true;
        document.getElementById("form_container").hidden = false;
    }
}

// Appel de init() (TP slide 57)
init();
