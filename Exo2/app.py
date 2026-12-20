
import json  #  import json (TP slide 12)
# Import du module Flask + render_template (ch.6 Flask, slides 98, 113)
from flask import Flask, render_template
# Instanciation de l'application Flask (ch.6 Flask, slides 99, 100)
app = Flask(__name__)

# Liste de dictionnaires (ch.6 Flask, slide 136)
persons = [
    {"id": 1, "nom": "JOHN", "prenom": "DOE", "points": 15},
    {"id": 2, "nom": "BOB", "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH", "points": 13},
]
# Route liée à une fonction (ch.6 Flask, slides 105 à 108)
@app.route('/')  # page d'accueil
def index():
    return render_template('index.html')
# Route appelée par la requête AJAX (GET), service de données brutes (ch.8, slides 47, 98)
@app.route('/getData')  # renvoie maintenant du JSON au lieu d'une template
def doGetData():
    # json.dumps transforme le tableau de dictionnaires en JSON (ch.8, slides 55, 56)
    persons_JSON = json.dumps(persons)
    # retourne le tableau en JSON
    return persons_JSON
# Lance le serveur au démarrage du fichier (ch.6 Flask, slides 91, 100)
if __name__ == '__main__':
    app.run(port=5000, debug=True)  # serveur sur le port 5000