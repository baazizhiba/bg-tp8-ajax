# TP8 - Exo3 : Service Web REST pour la table person
# Règles REST : routes, méthodes HTTP, codes (cours ch8, slides 120-123)
from flask import Flask, request, jsonify, make_response
from flaskext.mysql import MySQL

app = Flask(__name__)
mysql = MySQL()

# Configuration de la base de données (cours ch7, slide 101)
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_PORT'] = 3306
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'
app.config['MYSQL_DATABASE_DB'] = 'db_persons'
mysql.init_app(app)


# SELECT : GET, code 200 (cours ch8, slide 125)
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("SELECT id, nom, prenom, points FROM person")

    # Préparer le JSON : noms des colonnes + valeurs
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]
    cursor.close()
    conn.close()

    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    return make_response(jsonify(json_data), 200)


# INSERT : POST, code 201 (cours ch8, slide 126)
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    conn = mysql.connect()
    cursor = conn.cursor()

    # Nouvel id = max + 1 (1 si la table est vide)
    cursor.execute("SELECT max(id) FROM person")
    max_ID = cursor.fetchall()[0][0]
    new_ID = 1 if max_ID is None else max_ID + 1

    cursor.execute("INSERT INTO person (id, nom, prenom, points) VALUES (%s, %s, %s, %s)",
                   (new_ID, nom, prenom, points))
    conn.commit()
    cursor.close()
    conn.close()

    # Retourner l'id de la personne créée
    json_data = [{'id': new_ID}]
    return make_response(jsonify(json_data), 201)


# UPDATE : PUT, code 200 (cours ch8, slide 127)
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("UPDATE person SET nom=%s, prenom=%s, points=%s WHERE id=%s",
                   (nom, prenom, points, id))
    conn.commit()
    cursor.close()
    conn.close()

    return make_response("Record updated", 200)


# DELETE : DELETE, code 204 (cours ch8, slide 128)
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM person WHERE id=%s", (id,))
    conn.commit()
    cursor.close()
    conn.close()

    return make_response("Record deleted", 204)


if __name__ == '__main__':
    app.run(port=5000, debug=True)
