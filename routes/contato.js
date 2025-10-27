const express = require("express");
const router = express.Router();
const mysql = require('../myql').pool;

router.get("/", (req, res, next) => {
  mysql.getConnection((error, conn) => {
    if (error) {
      return res.status(500).send({ error: error });
    }
    conn.query("SELECT * FROM contato;", (error, resultado, field) => {
      conn.release();
      if (error) {
        return res.status(500).send({ error: error });
      }
      return res.status(200).send({ response: resultado });
    });
  });
});

router.post("/", (req, res, next) => {
  mysql.getConnection((error, conn) => {
    conn.query(
      "INSERT INTO contato (nome, nome_da_empresa, email, telefone, whatsapp) VALUES (?,?,?,?,?)",
      [
        req.body.nome,
        req.body.nome_da_empresa,
        req.body.email,
        req.body.telefone,
        req.body.whatsapp,
      ],
      (error, resultado, field) => {
        conn.release();

        if (error) {
          res.status(500).send({
            error: error,
            response: null,
          });
        }
        res.status(201).send({
          mensagem: "mensagem enviada com sucesso",
          id_contato: resultado.insertId,
        });
      }
    );
  });
});

router.delete('/:id', (req, res, next) => {
       mysql.getConnection((error, conn) => {
        if(error) { return res.status(500).send({ error: error }) }
        conn.query(`DELETE FROM contato WHERE id = ?;`,
            [req.params.id],
            (error, resultado, field) => {
                conn.release();
                if(error) { return res.status(500).send({ error: error }) }
                return res.status(202).send({ response: 'Candidato removida com sucesso' })
            }
        )
    })
});
module.exports = router;
