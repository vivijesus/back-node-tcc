const express = require('express');
const router = express.Router();
const mysql = require('../myql').pool;
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + file.originalname);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 500000000 },
});

//Candidatar candidato
router.post('/', upload.single('curriculo'), (req, res, next) => {

   mysql.getConnection((error, conn) => {
        if (error) { return res.status(500).send({ error: error }) }
        conn.query(
            `INSERT INTO candidato (
                id_vaga, nome, idade, sexo, escolaridade, curriculo, email, telefone) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [   
                    req.body.id_vaga,
                    req.body.nome, 
                    req.body.idade, 
                    req.body.sexo, 
                    req.body.escolaridade,
                    req.file.filename,
                    req.body.email,
                    req.body.telefone                
                ],
            (error, resultado, fields) => {
                conn.release();
                if (error) { return res.status(500).send({ error: error }) }
                return res.status(200).send({ menssagem: "Candidatura realizada com sucesso" })
            }
        )
    });

});


router.get('/', (req, res, next) => {
    mysql.getConnection((error, conn) => {
        if (error) { return res.status(500).send({ error: error }) }
        conn.query(`SELECT empregos.id_vaga,
                           empregos.titulo, 
                           candidato.id_candidato,                           
                           candidato.nome,
                           candidato.idade,
                           candidato.sexo,
                           candidato.escolaridade,
                           candidato.curriculo,
                           candidato.email,
                           candidato.telefone                            
                      FROM empregos
                INNER JOIN candidato
                        ON candidato.id_vaga = empregos.id_vaga;`,
            (error, resultado, field) => {
                conn.release();
                if (error) { return res.status(500).send({ error: error }) }

                const response = {
                    quantidade: resultado.length,
                    candidatos: resultado.map(cons => {
                        return {
                            id_candidato: cons.id_candidato,
                            id_vaga: cons.id_vaga,
                            titulo: cons.titulo,
                            nome: cons.nome,
                            idade: cons.idade,
                            sexo: cons.sexo,
                            escolaridade: cons.escolaridade,
                            email: cons.email,
                            telefone: cons.telefone,
                            curriculo: `http://localhost:3000/uploads/${cons.curriculo}`
                        }
                    })
                }

                return res.status(200).send({ response: response })
            }
        )
    });
});



//Deletar vaga
router.delete('/:id_candidato', (req, res, next) => {
       mysql.getConnection((error, conn) => {
        if(error) { return res.status(500).send({ error: error }) }
        conn.query(`DELETE FROM candidatos WHERE id_candidato = ?;`,
            [req.params.id_candidato],
            (error, resultado, field) => {
                conn.release();
                if(error) { return res.status(500).send({ error: error }) }
                return res.status(202).send({ response: 'Candidato removida com sucesso' })
            }
        )
    })
});


module.exports = router;