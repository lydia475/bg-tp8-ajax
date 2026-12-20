# Implémentation du service REST : ch.8, slides 124 à 128
# Import de Flask, request (données du formulaire), jsonify et make_response (ch.8, slides 125, 126)
from flask import Flask, request, jsonify, make_response, render_template
# Import du connecteur MySQL (ch.7, slide 98)
from flaskext.mysql import MySQL
# Instanciation de l'application Flask (ch.6 Flask, slides 99, 100)
app = Flask(__name__)

# Configuration du connecteur (ch.7, slides 101 à 103)
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'
app.config['MYSQL_DATABASE_DB'] = 'db_persons'
# Instance du connecteur (ch.7, slide 99)
mysql = MySQL()
# Initialisation avec la configuration de l'application (ch.7, slide 100)
mysql.init_app(app)


@app.route('/')
def index():
    return render_template('index.html')


# SELECT : GET /api/persons, réponse 200 (voir slides 120 à 123)
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Connexion à la BD (ch8_slide )
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL SELECT
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Préparer le fichier JSON
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]

    cursor.close()

    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # Envoi des données sous format JSON
    return make_response(jsonify(json_data), 200)


# INSERT : POST /api/persons, réponse 201 (voir slides 121 et 122)
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Récupération des données du formulaire
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Récupérer le max ID
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    new_ID = str(max_ID + 1)

    # Requete SQL INSERT
    req = "INSERT INTO person VALUES(" + new_ID + ", '" + nom + "', '" + prenom + "','" + points + "')"

    cursor.execute(req)
    # On confirme notre requete
    conn.commit()
    cursor.close()

    # Je peux retourner le ID de la personne créée
    json_data = [{'id': int(new_ID)}]

    return make_response(jsonify(json_data), 201)


# UPDATE : PUT /api/persons/<id>, réponse 200 (voir slides 120 à 122)
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Récupération des données du formulaire
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requete SQL UPDATE
    cursor.execute("UPDATE person set "
                   ' nom="' + nom + '"'
                   ', prenom="' + prenom + '"'
                   ', points=' + points +
                   ' where id=' + id)
    # On confirme notre requete
    conn.commit()
    cursor.close()

    return make_response("Record updated", 200)


# DELETE : DELETE /api/persons/<id>, réponse 204 (voir slides 121 et 122)
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requete SQL DELETE
    cursor.execute("DELETE FROM person where id=" + id)
    conn.commit()
    cursor.close()

    return make_response("Record deleted", 204)


if __name__ == '__main__':
    app.run(port=5000, debug=True)  # serveur sur le port 5000
