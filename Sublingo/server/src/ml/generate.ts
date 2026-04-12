import { spawn } from 'child_process'

export const generateSentence = (word: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const py = spawn('python3', ['-u', 'src/ml/generate.py', word])

    let data = ''
    let error = ''

    py.stdout.on('data', (chunk) => {
      data += chunk.toString()
    })

    py.stderr.on('data', (chunk) => {
      error += chunk.toString()
    })

    py.on('close', (code) => {
      if (code !== 0) {
        return reject(error)
      }

      resolve(data.trim())
    })
  })
}