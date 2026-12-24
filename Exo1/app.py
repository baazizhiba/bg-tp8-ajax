# TP8 - Exo1 : Multi Page App sans Ajax
from flask import Flask, render_template

# Creation du serveur web (cours ch7, slide 97)
app = Flask(__name__)

# Donnees : liste de dictionnaires
PERSONS = [
    {"id": 1, "nom": "JOHN", "prenom": "DOE", "points": 15},
    {"id": 2, "nom": "BOB", "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH", "points": 13},
]


# Requete HTTP GET du navigateur (cours ch8, slides 9 et 19)
@app.route('/')
def index():
    return render_template('index.html')


# Flask envoie les donnees a la template (cours ch8, slide 11)
@app.route('/getData')
def getData():
    return render_template('data.html', persons=PERSONS)


# Le serveur ecoute sur le port 5000
if __name__ == '__main__':
    app.run(port=5000, debug=True)
