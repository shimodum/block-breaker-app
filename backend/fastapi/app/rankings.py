from app.database import get_connection


def get_rankings():
    sql = """
        SELECT
            RANK() OVER (ORDER BY MAX(scores.score) DESC) AS `rank`,
            users.id AS user_id,
            users.name,
            MAX(scores.score) AS best_score
        FROM scores
        INNER JOIN users
            ON scores.user_id = users.id
        GROUP BY users.id, users.name
        ORDER BY best_score DESC, user_id ASC
        LIMIT 10
    """

    with get_connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(sql)
            return cursor.fetchall()
