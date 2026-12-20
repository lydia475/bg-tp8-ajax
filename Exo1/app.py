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
# Décorateur @app.route : associe une route à une fonction (ch.6 Flask, slides 105 à 108)
@app.route('/')  # page d'accueil
def index():
    return render_template('index.html')
# Route appelée par l'action du formulaire (ch.5, slide 94 ; ch.6 Flask, slide 121)
@app.route('/getData')  # renvoie une NOUVELLE page HTML
def doGetData():
    # Passe persons à la template Jinja (ch.6 Flask, slides 126, 136)
    return render_template('data.html', persons=persons)

if __name__ == '__main__':
    app.run(port=5000, debug=True)  # serveur sur le port 5000