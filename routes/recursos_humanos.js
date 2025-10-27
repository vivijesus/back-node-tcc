const express = require('express');
const router = express.Router();
const mysql = require('../myql').pool;
const login = require('../middleware/login');

//Listar vagas
router.get('/', (req, res, next) => {
    mysql.getConnection((error, conn) => {
        if (error) { return res.status(500).send({ error: error }) }
        conn.query(
            'SELECT * FROM empregos',
            (error, resultado, fields) => {
                conn.release();
                if (error) { return res.status(500).send({ error: error }) }
                return res.status(200).send({ response: resultado })
            }
        )
    })
});

//Cadastrar vagas
router.post('/', login, (req, res, next) => {
  
    mysql.getConnection((error, conn) => {
        if (error) { return res.status(500).send({ error: error }) }
        conn.query(
            'INSERT INTO empregos (titulo, descricao, salario) VALUES (?, ?, ?)',
            [req.body.titulo, req.body.descricao, req.body.salario],
            (error, resultado, field) => {
                conn.release();
                if (error) {
                    return res.status(500).send({
                        error: error,
                        response: null
                    })
                }

                res.status(201).send({
                    mensagem: 'Vaga cadastrada com sucesso',
                    id_vaga: resultado.insertId

                })
            }
        )
    })

});

//Listar vagas por unidade
router.get('/:id_vaga', (req, res, next) => {
     mysql.getConnection((error, conn) => {
        if (error) { return res.status(500).send({ error: error }) }
        conn.query(
            'SELECT * FROM empregos WHERE id_vaga = ?',
            [req.params.id_vaga],
            (error, resultado, fields) => {
                conn.release();
                if (error) { return res.status(500).send({ error: error }) }
                return res.status(200).send({ response: resultado })
            }
        )
    })
});


//Alterar vaga 
router.patch('/', (req, res, next) => {
    mysql.getConnection((error, conn) => {
        if (error) { return res.status(500).send({ error: error }) }
        conn.query(
            `UPDATE empregos
                SET titulo = ?,
                    descricao = ?,
                    salario = ?
                WHERE id_vaga = ? 
                `,
            [
                req.body.titulo,
                req.body.descricao,
                req.body.salario,
                req.body.id_vaga
            ],
            (error, resultado, fields) => {
                conn.release();
                if (error) { return res.status(500).send({ error: error }) }
                return res.status(201).send({ menssagem: 'Vaga alterado com sucesso!' })
            }
        )
    })
});



//Deletar vaga
router.delete('/:id_vaga', (req, res, next) => {
       mysql.getConnection((error, conn) => {
        if(error) { return res.status(500).send({ error: error }) }
        conn.query(`DELETE FROM empregos WHERE id_vaga = ?;`,
            [req.params.id_vaga],
            (error, resultado, field) => {
                conn.release();
                if(error) { return res.status(500).send({ error: error }) }
                return res.status(202).send({ response: 'Vaga removida com sucesso' })
            }
        )
    })
});

module.exports = router;