export const fetchRecentGames = async (
  username,
  max = 20
) => {

  try {

    const response =
      await fetch(
        `https://lichess.org/api/games/user/${username}?max=${max}&moves=true&pgnInJson=true`,
        {
          headers: {
            Accept:
              'application/x-ndjson',
          },
        }
      )

    const text =
      await response.text()

    return text
      .trim()
      .split('\n')
      .map((line) =>
        JSON.parse(line)
      )

  } catch (error) {

    console.log(error)

    return []
  }
}