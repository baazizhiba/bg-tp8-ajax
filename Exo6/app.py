# TP8 - app.py : service Web REST sur la table PERSON [Cours ch8, slide 118 : CRUD]
# Règle 1 : routes au pluriel (slide 120) ; Règle 2 : méthodes HTTP (slide 121)
# Règle 3 : codes de réponse (slide 122) ; préfixe /api (slide 123)
from flask import Flask, render_template, request, jsonify, make_response
from flaskext.mysql import MySQL

app = Flask(__name__)

# Connecteur Flask <-> MySQL, port 3306 [Cours ch8, slides 6-7]
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_PORT'] = 3306
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'   # mettez votre mot de passe
app.config['MYSQL_DATABASE_DB'] = 'db_persons'
mysql = MySQL(app)


# Page unique de l'application (SPA) [Cours ch8, slide 32]
@app.route('/')
def index():
    return render_template('index.html')


# CONSULTATION : GET, réponse 200 en JSON [Cours ch8, slide 125]
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("SELECT id, nom, prenom, points from PERSON")
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]   # noms des colonnes
    cursor.close()
    conn.close()
    json_data = [dict(zip(row_headers, result)) for result in data]
    # Données brutes au format JSON [Cours ch8, slides 55-57 et 98]
    return make_response(jsonify(json_data), 200)


# INSERTION : POST, réponse 201 [Cours ch8, slide 126]
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0] or 0   # 0 si la table est vide
    new_ID = str(max_ID + 1)
    req = "INSERT INTO person VALUES(" + new_ID + ', "' + nom + '", "' + prenom + '",' + points + ')'
    cursor.execute(req)
    conn.commit()      # confirme l'écriture
    cursor.close()
    conn.close()
    # On retourne l'id créé pour l'afficher côté client
    return make_response(jsonify([{'id': int(new_ID)}]), 201)


# MISE A JOUR : PUT, <id> est un argument, réponse 200 [Cours ch8, slide 127]
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute('UPDATE person set nom="' + nom + '", prenom="' + prenom +
                   '", points=' + points + ' where id=' + id)
    conn.commit()
    cursor.close()
    conn.close()
    return make_response("Record updated", 200)


# SUPPRESSION : DELETE, réponse 204 sans contenu [Cours ch8, slide 128]
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    conn = mysql.connect()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM person where id=" + id)
    conn.commit()
    cursor.close()
    conn.close()
    return make_response("Record deleted", 204)


if __name__ == '__main__':
    app.run(port=5000, debug=True)
