"use strict"; // Mode strict obligatoire (slide 51)

// Déclaration et initialisation des variables globales (slide 50, 51 )
// let : variable ; const : constante (cours JS, slide 51)
let lignes = 0;
let total_points = 0;

// Tableau d'objets (cours JS, slides 38 à 40)
let persons = [];

// Variable globale pour la requête AJAX (déclarée à cause du mode strict)
let httpRequest;

// Déclaration d'une fonction (cours JS, slide 45)
function init() {
    getPersons();
}

// onclick : événement (cours JS, slides 133 à 136)
function actualiser() {
    // getPersons va récupérer les données du Serveur
    getPersons();
}


function getPersons() {
    httpRequest = new XMLHttpRequest();                  // (voir slide 46)
    httpRequest.open('GET', '/api/persons');             // (voir slide 73)
    httpRequest.onreadystatechange = doAfficherPersons;  // (voir slide 74)
    httpRequest.send();                                  // (voir slide 75)
}


function doAfficherPersons() {
    // querySelectorAll : retourne une collection d'éléments (cours JS, slides 76 à 78)
    const rows = document.querySelectorAll("table tbody tr");
    // Boucle for...of (cours JS, slide 44)
    for (let row of rows) {
        row.remove(); // Supprimer la ligne du DOM (slide 99, 100)
    }

    lignes = 0;
    total_points = 0;

    // Etape 1: Je vérifie que ma requête est satisfaite entièrement (voir slide 77)
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Etape 2: Traiter la réponse (voir slide 78)
        if (httpRequest.status === 200) {

            // Etape 3: Extraire le contenu de la réponse (JSON) (voir slide 79)
            const reponse = httpRequest.responseText;

            // Etape 4: Parser JSON en Tableau JS (voir slide 60)
            persons = JSON.parse(reponse);

            // Etape 5: Parcourir le tableau et mettre à jour le DOM (voir slide 80)
            for (let p of persons) {
                // Boucle for...of (slide 44) 
                doInsert(p.id, p.nom, p.prenom, p.points);
            }
            update_summary(); // pour afficher 0 ligne(s) si la table est vide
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
    // querySelector : retrouve un élément avec un sélecteur CSS (cours JS, slides 76 à 78)
    const elt_nom = document.querySelector("#form_nom");
    const elt_prenom = document.querySelector("#form_prenom");
    const elt_points = document.querySelector("#form_points");

    // value : accès direct à un attribut (cours JS, slide 93)
    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    // parseInt : texte vers nombre entier (ch.8, slide 63)
    const points = parseInt(elt_points.value); 

    // Condition if ...else (slide 42)
    if (nom.trim() === "" || prenom.trim() === "" || Number.isNaN(points)) {
        window.alert("Formulaire incomplet !");
    } else {
        // Requête AJAX POST pour insérer dans la BD 
        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "api/persons");
        // Préciser le type de contenu à envoyer : ici, c'est un formulaire
        // Content-Type dans l'entête de la requête HTTP (ch.5, slide 69)
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Fonction anonyme définie directement dans onreadystatechange (TP slide 63)
        // Fonction anonyme / callback (cours JS, slides 46, 47)
        httpRequest.onreadystatechange = function () {
            // readyState 4 = DONE (ch.8, slide 77) ; status 201 = créé (ch.8, slide 122)
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                // Parser la réponse JSON (ch.8, slide 62)
                const resp = JSON.parse(httpRequest.response);
                // Le serveur retourne l'id de la ligne créée
                const id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                // push : ajoute à la fin du tableau (cours JS, slide 38)
                persons.push({ id: id, nom: nom, prenom: prenom, points: points });
            }
        };

        // Données envoyées dans le corps de la requête (ch.5, slide 69)
        const data = "valNom=" + nom
                   + "&valPrenom=" + prenom
                   + "&valPoints=" + points;

        // Envoi de la requête (ch.8, slide 75)
        httpRequest.send(data);

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}

//Fonction gérant l'incrémentation des lignes, le calcul des points et l'appel de la mise à jour (slide 45)
function doInsert(id, nom, prenom, points) {
    lignes++; 
    // let num = lignes;  // ne sert plus : on affiche l'id de la BD (TP slide 52)

    total_points += points; 
    doInsertRowTable(id, nom, prenom, points);   // on passe l'id en paramètre
    update_summary();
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
 */
function doInsertRowTable(num, nom, prenom, points) {
    // Retrouver le corps du tableau (cours JS, slides 76 à 78)
    const tableBody = document.querySelector("table tbody");
// Créer un élément HTML à partir de zéro (slide 104)
    const row = document.createElement("tr");

    // Création des cellules td (cours JS, slide 104)
    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");
// innerText : contenu texte de l'élément (slide 90, 91)
    col1.innerText = num;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;
// CreateElements (slide 104)
    const checkbox = document.createElement("input");
    // setAttribute : modifie un attribut (cours JS, slide 107)
    checkbox.setAttribute("type", "checkbox"); 
    // appendChild : ajoute un élément enfant à la fin (slide 103, 104)
    col5.appendChild(checkbox);

    // setAttribute : attribut class (cours JS, slide 107)
    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
// append() : manière simple de rajouter à la fin, accepte plusieurs éléments (slide 98)
    row.append(col1, col2, col3, col4, col5);
    tableBody.append(row);
}

//Fonction associée au bouton "Supprimer" pour effacer les lignes sélectionnées (slide 135, 136)
function deleteRow() {
    
    if (lignes === 0) {
        window.alert("Le tableau est vide !"); // alert() (slide 116)
        return;
    }

 // querySelectorAll retourne toujours une collection d'éléments (slide 76, 77)
    const rows = document.querySelectorAll("table tbody tr");
    // Sélecteur CSS pour les cases cochées (cours JS, slides 76 à 78)
    const checkedBoxes = document.querySelectorAll("table tbody td.col_chkbox input[type='checkbox']:checked");

    if (checkedBoxes.length === 0) {
        window.alert("Sélectionnez au moins une ligne !"); // alerte() (slide 116)
        return;
    }

    
    // confirm : boîte de confirmation, méthode de window (cours JS, slide 116)
    const confirmation = window.confirm("Voulez-vous vraiment supprimer les lignes sélectionnées ?");
    if (!confirmation) {
        return; 
    }

     // Boucle for (slide 44)
    for (let i = rows.length - 1; i >= 0; i--) {
        const row = rows[i];
        const checkbox = row.querySelector("td.col_chkbox input[type='checkbox']");

        if (checkbox && checkbox.checked) {
            const points = parseInt(row.cells[3].innerText);

            total_points -= points;
            lignes--;

            persons.splice(i, 1);

            // Supprimer la ligne du DOM (slide 99, 100)
            row.remove();
        }
    }

    const remainingRows = document.querySelectorAll("table tbody tr");
    let indexNum = 1;
    for (let r of remainingRows) {
        r.cells[0].innerText = indexNum++;
    }

    // Mettre à jour le résumé (slide 45)
    update_summary();
}

/**
 * Fonction associée au bouton "Console Tableau" (slide 135 , 136)
 */
function consoleTableau() {
    // console : affichage dans la console (cours JS, slide 33)
    console.table(persons);
}

// Appel de init() (TP slide 57)
// Script exécuté une fois la page chargée : script à la fin de body ou defer (cours JS, slides 26, 27)
init();