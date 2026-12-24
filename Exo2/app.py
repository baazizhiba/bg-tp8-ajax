# TP8 - Exo2 : Single Page App avec Ajax
import json
from flask import Flask, render_template

# Création du serveur web (cours ch7, slide 97)
app = Flask(__name__)

persons = [
    {"id": 1, "nom": "JOHN", "prenom": "DOE", "points": 15},
    {"id": 2, "nom": "BOB", "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH", "points": 13},
]


# La seule page de l'application (cours ch8, slides 32-33)
@app.route('/')
def index():
    return render_template('index.html')


# Retourne des données JSON au lieu d'une page (cours ch8, slide 55)
@app.route('/getData')
def doGetData():
    # json.dumps transforme la liste en texte JSON
    persons_JSON = json.dumps(persons)
    return persons_JSON


if __name__ == '__main__':
    app.run(port=5000, debug=True)
