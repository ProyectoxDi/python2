window.ACADEMIA = window.ACADEMIA || {};
window.ACADEMIA.CHALLENGES = window.ACADEMIA.CHALLENGES || [];

window.ACADEMIA.CHALLENGES.push(

  // =========================================================================
  // TEMA 28: ALGORITMOS INTEGRADORES (10 RETOS)
  // =========================================================================

  {
    id: 1,
    topicId: 28,
    levelId: 1,
    number: 1,
    title: "Presentar un mensaje completo",
    objective: "Integrar instrucciones secuenciales para mostrar información organizada.",
    statement: "Crea un programa que muestre el título Academia Python, el mensaje Estoy aprendiendo a programar y una despedida que diga Hasta pronto.",
    instructions: [
      "Utiliza print() para mostrar Academia Python.",
      "En una segunda instrucción muestra Estoy aprendiendo a programar.",
      "En una tercera instrucción muestra Hasta pronto.",
      "Ejecuta el programa y revisa el orden de los mensajes."
    ],
    hints: [
      "Cada mensaje puede mostrarse con una instrucción print().",
      "Escribe cada instrucción en una línea diferente.",
      "El orden de las instrucciones determina el orden de los mensajes."
    ],
    allowedCategories: ["datos"],
    initialBlocks: null,
    expectedBehavior: "Deben mostrarse tres líneas, en este orden: Academia Python, Estoy aprendiendo a programar y Hasta pronto."
  },

  {
    id: 2,
    topicId: 28,
    levelId: 1,
    number: 2,
    title: "Calcular el total de una compra",
    objective: "Combinar variables y operaciones matemáticas en un algoritmo sencillo.",
    statement: "Una persona compra 3 cuadernos que cuestan 5 soles cada uno. Guarda la cantidad y el precio en variables, calcula el total y muestra cuánto debe pagar.",
    instructions: [
      "Crea una variable llamada cantidad y asígnale 3.",
      "Crea una variable llamada precio y asígnale 5.",
      "Multiplica cantidad por precio.",
      "Guarda el resultado en una variable llamada total.",
      "Muestra el total."
    ],
    hints: [
      "La cantidad de cuadernos es 3.",
      "El precio de cada cuaderno es 5.",
      "El total se calcula multiplicando cantidad por precio.",
      "Utiliza total = cantidad * precio."
    ],
    allowedCategories: ["datos", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "El programa debe mostrar que el total de la compra es 15 soles."
  },

  {
    id: 3,
    topicId: 28,
    levelId: 2,
    number: 3,
    title: "Decidir si una persona puede ingresar",
    objective: "Integrar variables y condiciones para tomar una decisión.",
    statement: "Crea una variable edad con el valor 16. Comprueba si la edad es mayor o igual a 18. Si se cumple, muestra Puede ingresar. En caso contrario, muestra No puede ingresar.",
    instructions: [
      "Crea la variable edad y asígnale 16.",
      "Utiliza una condición if para comprobar si edad es mayor o igual a 18.",
      "Si se cumple, muestra Puede ingresar.",
      "Utiliza else para mostrar No puede ingresar cuando la condición sea falsa.",
      "Ejecuta el programa."
    ],
    hints: [
      "La comparación es edad >= 18.",
      "Utiliza if para comprobar la condición.",
      "Utiliza else para indicar qué sucede si no se cumple.",
      "Recuerda que la edad inicial es 16."
    ],
    allowedCategories: ["datos", "decisiones"],
    initialBlocks: null,
    expectedBehavior: "Debe mostrarse: No puede ingresar."
  },

  {
    id: 4,
    topicId: 28,
    levelId: 2,
    number: 4,
    title: "Clasificar el resultado de una evaluación",
    objective: "Combinar comparaciones y condiciones alternativas.",
    statement: "Una evaluación tiene una nota de 17. Si la nota es mayor o igual a 15, muestra Excelente. Si es mayor o igual a 11, muestra Aprobado. En cualquier otro caso, muestra Necesita practicar.",
    instructions: [
      "Crea una variable nota con el valor 17.",
      "Utiliza if para comprobar si nota es mayor o igual a 15.",
      "Muestra Excelente si se cumple.",
      "Utiliza elif para comprobar si nota es mayor o igual a 11.",
      "Muestra Aprobado si se cumple la segunda condición.",
      "Utiliza else para mostrar Necesita practicar.",
      "Ejecuta el programa."
    ],
    hints: [
      "La primera condición debe comprobar nota >= 15.",
      "La segunda condición debe comprobar nota >= 11.",
      "Utiliza elif para revisar otra posibilidad.",
      "El orden de las condiciones es importante."
    ],
    allowedCategories: ["datos", "decisiones"],
    initialBlocks: null,
    expectedBehavior: "Debe mostrarse: Excelente."
  },

  {
    id: 5,
    topicId: 28,
    levelId: 3,
    number: 5,
    title: "Sumar los primeros cinco números",
    objective: "Integrar un ciclo for, un contador acumulador y una operación matemática.",
    statement: "Crea un programa que sume los números del 1 al 5 utilizando un ciclo for. Muestra el resultado final.",
    instructions: [
      "Crea una variable total y asígnale 0.",
      "Utiliza un ciclo for para recorrer los números del 1 al 5.",
      "En cada repetición agrega el número actual a total.",
      "Muestra total después de terminar el ciclo."
    ],
    hints: [
      "Inicializa el acumulador con total = 0.",
      "Utiliza range(1, 6) para recorrer del 1 al 5.",
      "Dentro del ciclo utiliza total = total + numero.",
      "Muestra el acumulador después del ciclo."
    ],
    allowedCategories: ["datos", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "La suma final debe ser 15."
  },

  {
    id: 6,
    topicId: 28,
    levelId: 3,
    number: 6,
    title: "Contar números pares",
    objective: "Integrar ciclos, condiciones y contadores.",
    statement: "Recorre los números del 1 al 10. Cuenta cuántos son pares y muestra la cantidad al finalizar.",
    instructions: [
      "Crea una variable contador y asígnale 0.",
      "Utiliza un ciclo for para recorrer los números del 1 al 10.",
      "Dentro del ciclo comprueba si el número es divisible entre 2.",
      "Si es par, aumenta contador en 1.",
      "Al terminar el ciclo, muestra contador."
    ],
    hints: [
      "Utiliza range(1, 11) para recorrer los números.",
      "Un número es par cuando numero % 2 == 0.",
      "Aumenta el contador con contador = contador + 1.",
      "Muestra el resultado después del ciclo."
    ],
    allowedCategories: ["datos", "decisiones", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "La cantidad de números pares debe ser 5."
  },

  {
    id: 7,
    topicId: 28,
    levelId: 4,
    number: 7,
    title: "Analizar una lista de números",
    objective: "Combinar listas, recorridos, condiciones y acumuladores.",
    statement: "Analiza la lista [5, 8, 12, 3, 10]. Calcula la suma de sus elementos y cuenta cuántos números son mayores o iguales a 8. Muestra ambos resultados.",
    instructions: [
      "Crea una lista llamada numeros con los valores indicados.",
      "Crea una variable suma con el valor 0.",
      "Crea una variable contador con el valor 0.",
      "Recorre la lista utilizando for.",
      "Agrega cada número al acumulador suma.",
      "Comprueba si cada número es mayor o igual a 8.",
      "Si cumple, aumenta contador en 1.",
      "Muestra suma y contador."
    ],
    hints: [
      "Puedes recorrer la lista con for numero in numeros.",
      "Actualiza la suma con suma = suma + numero.",
      "Comprueba numero >= 8.",
      "Aumenta el contador solamente cuando la condición se cumpla.",
      "Los resultados deben mostrarse después del recorrido."
    ],
    allowedCategories: ["datos", "listas", "decisiones", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "La suma debe ser 38 y la cantidad de números mayores o iguales a 8 debe ser 3."
  },

  {
    id: 8,
    topicId: 28,
    levelId: 4,
    number: 8,
    title: "Crear un informe con funciones",
    objective: "Integrar funciones, parámetros, listas y valores devueltos.",
    statement: "Crea una función que reciba una lista y devuelva su suma. Crea otra función que reciba una lista y devuelva su promedio. Utiliza ambas para analizar [10, 20, 30, 40] y muestra los resultados.",
    instructions: [
      "Define una función llamada calcular_suma que reciba numeros.",
      "Dentro de ella devuelve sum(numeros).",
      "Define una función llamada calcular_promedio que reciba numeros.",
      "Devuelve sum(numeros) dividido entre len(numeros).",
      "Crea la lista [10, 20, 30, 40].",
      "Llama a las dos funciones y guarda sus resultados.",
      "Muestra la suma y el promedio."
    ],
    hints: [
      "Una función se define con def.",
      "Utiliza return para devolver cada resultado.",
      "sum() calcula la suma de una lista.",
      "len() permite conocer cuántos elementos tiene.",
      "El promedio se obtiene dividiendo la suma entre la cantidad."
    ],
    allowedCategories: ["datos", "listas", "funciones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "La suma debe ser 100 y el promedio debe ser 25.0."
  },

  {
    id: 9,
    topicId: 28,
    levelId: 5,
    number: 9,
    title: "Generar un informe de estudiante",
    objective: "Integrar diccionarios, funciones, condiciones y presentación de información.",
    statement: "Crea un diccionario con el nombre Lucía y las notas [16, 14, 18]. Crea una función que calcule el promedio de las notas. Después muestra el nombre, el promedio y una clasificación: Aprobado si el promedio es mayor o igual a 11; en caso contrario, Necesita practicar.",
    instructions: [
      "Crea un diccionario llamado estudiante.",
      "Agrega la clave nombre con el valor Lucía.",
      "Agrega la clave notas con la lista [16, 14, 18].",
      "Define una función llamada calcular_promedio que reciba una lista.",
      "Devuelve la suma de las notas dividida entre su cantidad.",
      "Obtén el promedio utilizando las notas del diccionario.",
      "Muestra el nombre y el promedio.",
      "Utiliza if y else para mostrar la clasificación."
    ],
    hints: [
      "Puedes guardar una lista dentro de un diccionario.",
      "Consulta las notas con estudiante[\"notas\"].",
      "Envía esa lista a calcular_promedio().",
      "El promedio se calcula con sum(notas) / len(notas).",
      "Comprueba si el promedio es mayor o igual a 11."
    ],
    allowedCategories: ["datos", "diccionarios", "listas", "funciones", "decisiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "Debe mostrarse el nombre Lucía, el promedio 16.0 y la clasificación Aprobado."
  },

  {
    id: 10,
    topicId: 28,
    levelId: 5,
    number: 10,
    title: "Construir un analizador de números",
    objective: "Resolver un problema integrando funciones, listas, ciclos, condiciones y acumuladores.",
    statement: "Crea una función llamada analizar_numeros que reciba la lista [5, 8, 12, 15]. La función debe calcular la suma de todos los números y contar cuántos son pares. Debe devolver ambos resultados. Después muestra la suma y la cantidad de números pares.",
    instructions: [
      "Define analizar_numeros con el parámetro numeros.",
      "Inicializa una variable suma con 0.",
      "Inicializa una variable pares con 0.",
      "Recorre la lista con un ciclo for.",
      "Suma cada número en la variable suma.",
      "Comprueba si el número es par.",
      "Si es par, aumenta pares en 1.",
      "Al terminar el recorrido, devuelve suma y pares.",
      "Llama a la función enviando [5, 8, 12, 15].",
      "Guarda los dos resultados y muéstralos."
    ],
    hints: [
      "Utiliza suma = 0 y pares = 0 al inicio.",
      "Recorre los elementos con for numero in numeros.",
      "Utiliza suma = suma + numero.",
      "Comprueba si numero % 2 == 0.",
      "Puedes devolver dos valores con return suma, pares.",
      "Puedes recibir los dos resultados en variables separadas."
    ],
    allowedCategories: ["datos", "listas", "funciones", "decisiones", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "La función debe devolver una suma de 40 y una cantidad de números pares igual a 2."
  },


  // =========================================================================
  // TEMA 29: DEPURACIÓN (10 RETOS)
  // =========================================================================

  {
    id: 1,
    topicId: 29,
    levelId: 1,
    number: 1,
    title: "Corregir una instrucción print",
    objective: "Reconocer y corregir un error sencillo de escritura en una instrucción.",
    statement: "El siguiente programa tiene un error: print \"Hola, estudiante\". Corrige la instrucción para que Python pueda mostrar el mensaje.",
    instructions: [
      "Observa la instrucción que presenta el error.",
      "Recuerda cómo se escribe print() en Python.",
      "Agrega los paréntesis necesarios.",
      "Mantén el mensaje dentro de las comillas.",
      "Ejecuta el programa corregido."
    ],
    hints: [
      "print es una función.",
      "Las funciones utilizan paréntesis para recibir sus datos.",
      "La instrucción correcta comienza con print(.",
      "No elimines el texto del mensaje."
    ],
    allowedCategories: ["datos"],
    initialBlocks: null,
    expectedBehavior: "La instrucción corregida debe ser print(\"Hola, estudiante\") y mostrar: Hola, estudiante."
  },

  {
    id: 2,
    topicId: 29,
    levelId: 1,
    number: 2,
    title: "Encontrar el nombre incorrecto",
    objective: "Identificar errores en los nombres de variables.",
    statement: "El programa tiene un error: nombre = \"Ana\" y después utiliza print(nomre). Encuentra el problema y corrige el nombre de la variable.",
    instructions: [
      "Lee el nombre de la variable que se crea.",
      "Observa el nombre que se utiliza en print().",
      "Compara ambos nombres.",
      "Corrige el nombre escrito incorrectamente.",
      "Ejecuta el programa."
    ],
    hints: [
      "Python distingue los nombres de las variables.",
      "Observa las letras de nombre y nomre.",
      "La variable debe escribirse siempre de la misma manera.",
      "Corrige print() para utilizar nombre."
    ],
    allowedCategories: ["datos", "variables"],
    initialBlocks: null,
    expectedBehavior: "El programa debe mostrar: Ana. La instrucción correcta es print(nombre)."
  },

  {
    id: 3,
    topicId: 29,
    levelId: 2,
    number: 3,
    title: "Cerrar correctamente un texto",
    objective: "Detectar errores en las comillas de una cadena de texto.",
    statement: "El siguiente código está incompleto: mensaje = \"Bienvenido a Python. Falta corregir la instrucción para que el texto tenga sus comillas de apertura y cierre. Después muestra mensaje.",
    instructions: [
      "Observa dónde comienza el texto.",
      "Identifica qué elemento falta al final.",
      "Agrega la comilla de cierre.",
      "Utiliza print(mensaje) para mostrar el texto.",
      "Ejecuta el programa."
    ],
    hints: [
      "Los textos deben estar delimitados por comillas.",
      "Si utilizas comillas dobles al inicio, debes cerrarlas con comillas dobles.",
      "Revisa que la instrucción esté completa.",
      "Después muestra la variable mensaje."
    ],
    allowedCategories: ["datos", "variables"],
    initialBlocks: null,
    expectedBehavior: "El programa debe mostrar: Bienvenido a Python. La asignación debe ser mensaje = \"Bienvenido a Python.\"."
  },

  {
    id: 4,
    topicId: 29,
    levelId: 2,
    number: 4,
    title: "Corregir una comparación",
    objective: "Diferenciar el operador de asignación del operador de comparación.",
    statement: "El programa quiere comprobar si edad es igual a 10, pero tiene este error: if edad = 10:. Corrige la condición y muestra Tienes 10 años cuando se cumpla.",
    instructions: [
      "Observa el operador utilizado en la condición.",
      "Recuerda que = sirve para asignar un valor.",
      "Para comparar dos valores utiliza ==.",
      "Corrige la condición if.",
      "Muestra Tienes 10 años dentro del bloque de la condición.",
      "Prueba el programa con edad = 10."
    ],
    hints: [
      "El problema está en el signo utilizado para comparar.",
      "Para comprobar igualdad se utilizan dos signos iguales.",
      "La condición debe comenzar con if edad == 10:.",
      "No olvides los dos puntos al final."
    ],
    allowedCategories: ["datos", "variables", "decisiones"],
    initialBlocks: null,
    expectedBehavior: "Con edad = 10, el programa debe mostrar: Tienes 10 años."
  },

  {
    id: 5,
    topicId: 29,
    levelId: 3,
    number: 5,
    title: "Corregir la indentación",
    objective: "Reconocer la importancia de la indentación en los bloques de código.",
    statement: "El siguiente programa tiene un problema de indentación: nota = 16; if nota >= 11:; print(\"Aprobado\"). Corrige la posición de print() para que pertenezca al bloque if.",
    instructions: [
      "Identifica la condición if.",
      "Observa que print() debe ejecutarse cuando la condición sea verdadera.",
      "Coloca print() con sangría dentro del bloque if.",
      "Mantén los dos puntos al final de la condición.",
      "Ejecuta el programa."
    ],
    hints: [
      "Python utiliza espacios para organizar los bloques.",
      "Las instrucciones dentro de if deben tener sangría.",
      "Utiliza cuatro espacios antes de print().",
      "No coloques print() al mismo nivel que if."
    ],
    allowedCategories: ["datos", "decisiones"],
    initialBlocks: null,
    expectedBehavior: "El programa corregido debe mostrar: Aprobado."
  },

  {
    id: 6,
    topicId: 29,
    levelId: 3,
    number: 6,
    title: "Corregir el rango de repetición",
    objective: "Detectar un error en los límites de un ciclo for.",
    statement: "El programa utiliza for numero in range(1, 5): para mostrar los números del 1 al 5. Sin embargo, solamente muestra del 1 al 4. Corrige el rango para incluir el número 5.",
    instructions: [
      "Observa el valor inicial y final de range().",
      "Recuerda que el límite final de range() no se incluye.",
      "Modifica el límite final.",
      "Mantén print(numero) dentro del ciclo.",
      "Ejecuta el programa."
    ],
    hints: [
      "range(1, 5) llega hasta el 4.",
      "El segundo valor de range() indica dónde se detiene, sin incluirlo.",
      "Para llegar al 5 debes utilizar range(1, 6).",
      "No cambies el valor inicial."
    ],
    allowedCategories: ["datos", "repeticiones"],
    initialBlocks: null,
    expectedBehavior: "El programa debe mostrar los números 1, 2, 3, 4 y 5, cada uno en una línea."
  },

  {
    id: 7,
    topicId: 29,
    levelId: 4,
    number: 7,
    title: "Corregir un acumulador",
    objective: "Identificar un error lógico en la actualización de una suma.",
    statement: "El siguiente programa intenta sumar [2, 3, 4, 6], pero utiliza total = numero dentro del ciclo. Corrige la operación para que acumule todos los valores.",
    instructions: [
      "Crea o conserva la lista [2, 3, 4, 6].",
      "Inicializa total con 0.",
      "Recorre la lista con for.",
      "Observa cómo se actualiza total.",
      "Corrige la operación para sumar el número actual al total anterior.",
      "Muestra total después del ciclo."
    ],
    hints: [
      "Un acumulador conserva el resultado anterior.",
      "No debes reemplazar total por cada número.",
      "Utiliza total = total + numero.",
      "La suma debe incluir los cuatro elementos."
    ],
    allowedCategories: ["datos", "listas", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "La suma corregida debe ser 15."
  },

  {
    id: 8,
    topicId: 29,
    levelId: 4,
    number: 8,
    title: "Corregir una posición de lista",
    objective: "Identificar un error de índice al consultar un elemento de una lista.",
    statement: "La lista frutas = [\"Manzana\", \"Pera\", \"Uva\"] contiene tres elementos. El programa utiliza print(frutas[3]) para mostrar Uva. Corrige el índice.",
    instructions: [
      "Observa los elementos de la lista.",
      "Recuerda que las posiciones comienzan desde 0.",
      "Identifica la posición de Uva.",
      "Corrige el número dentro de los corchetes.",
      "Ejecuta print() con el índice correcto."
    ],
    hints: [
      "Manzana está en la posición 0.",
      "Pera está en la posición 1.",
      "Uva está en la posición 2.",
      "Utiliza frutas[2]."
    ],
    allowedCategories: ["datos", "listas"],
    initialBlocks: null,
    expectedBehavior: "El programa debe mostrar: Uva."
  },

  {
    id: 9,
    topicId: 29,
    levelId: 5,
    number: 9,
    title: "Corregir el resultado de una función",
    objective: "Detectar la diferencia entre mostrar y devolver un valor desde una función.",
    statement: "La función doble utiliza print(numero * 2), pero después el programa guarda su resultado en una variable y muestra esa variable. El resultado guardado es None. Corrige la función para que devuelva el doble de 5.",
    instructions: [
      "Observa la función doble.",
      "Identifica la instrucción print(numero * 2).",
      "Recuerda que print() muestra un valor, pero no lo devuelve.",
      "Cambia la instrucción para utilizar return.",
      "Ejecuta resultado = doble(5).",
      "Muestra resultado."
    ],
    hints: [
      "La función debe entregar el resultado al programa.",
      "Utiliza return en lugar de print() dentro de la función.",
      "Escribe return numero * 2.",
      "La llamada doble(5) debe devolver un valor que pueda guardarse."
    ],
    allowedCategories: ["datos", "funciones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "La función debe devolver 10 y la variable resultado debe contener 10."
  },

  {
    id: 10,
    topicId: 29,
    levelId: 5,
    number: 10,
    title: "Depurar un algoritmo de suma",
    objective: "Identificar y corregir un error lógico dentro de un algoritmo con ciclos y condiciones.",
    statement: "El programa debe sumar los números impares del 1 al 5. Sin embargo, cuando encuentra un número impar utiliza total = numero y reemplaza el resultado anterior. Corrige el acumulador para obtener la suma correcta.",
    instructions: [
      "Crea una variable total con el valor 0.",
      "Recorre los números del 1 al 5 con for.",
      "Comprueba si el número es impar utilizando numero % 2 == 1.",
      "Observa la operación que actualiza total.",
      "Corrige la operación para acumular los números impares.",
      "Muestra total después del ciclo."
    ],
    hints: [
      "Los números impares del 1 al 5 son 1, 3 y 5.",
      "La condición numero % 2 == 1 identifica los impares.",
      "El acumulador debe conservar la suma anterior.",
      "Utiliza total = total + numero.",
      "Comprueba que se sumen los tres números."
    ],
    allowedCategories: ["datos", "decisiones", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "La suma de 1 + 3 + 5 debe ser 9."
  },


  // =========================================================================
  // TEMA 30: PROYECTO FINAL (10 RETOS)
  // =========================================================================

  {
    id: 1,
    topicId: 30,
    levelId: 1,
    number: 1,
    title: "Mi primer programa personal",
    objective: "Construir un programa sencillo que presente información organizada.",
    statement: "Crea un programa que presente una pequeña ficha personal. Debe mostrar el nombre Ana, la edad 10 y el mensaje Me gusta aprender Python.",
    instructions: [
      "Crea una variable llamada nombre con el valor Ana.",
      "Crea una variable llamada edad con el valor 10.",
      "Crea una variable llamada mensaje con el texto Me gusta aprender Python.",
      "Muestra el nombre.",
      "Muestra la edad.",
      "Muestra el mensaje."
    ],
    hints: [
      "Utiliza variables para guardar la información.",
      "Los textos deben escribirse entre comillas.",
      "La edad debe guardarse como número.",
      "Utiliza print() para mostrar cada dato."
    ],
    allowedCategories: ["datos", "variables"],
    initialBlocks: null,
    expectedBehavior: "El programa debe mostrar Ana, 10 y Me gusta aprender Python."
  },

  {
    id: 2,
    topicId: 30,
    levelId: 1,
    number: 2,
    title: "Mi pequeña calculadora",
    objective: "Construir un programa que realice operaciones matemáticas utilizando variables.",
    statement: "Crea una calculadora sencilla con dos números: 20 y 5. Calcula la suma, resta, multiplicación y división. Muestra los cuatro resultados.",
    instructions: [
      "Crea una variable numero1 con el valor 20.",
      "Crea una variable numero2 con el valor 5.",
      "Calcula la suma.",
      "Calcula la resta.",
      "Calcula la multiplicación.",
      "Calcula la división.",
      "Guarda cada resultado en una variable diferente.",
      "Muestra los cuatro resultados."
    ],
    hints: [
      "Utiliza + para sumar.",
      "Utiliza - para restar.",
      "Utiliza * para multiplicar.",
      "Utiliza / para dividir.",
      "Guarda cada operación en una variable."
    ],
    allowedCategories: ["datos", "variables", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "La suma debe ser 25, la resta 15, la multiplicación 100 y la división 4.0."
  },

  {
    id: 3,
    topicId: 30,
    levelId: 2,
    number: 3,
    title: "Clasificador de resultados",
    objective: "Construir un programa que clasifique una nota mediante condiciones.",
    statement: "Crea un programa que analice la nota 13. Si la nota es mayor o igual a 18, muestra Excelente. Si es mayor o igual a 15, muestra Muy bien. Si es mayor o igual a 11, muestra Aprobado. En otro caso, muestra Necesita practicar.",
    instructions: [
      "Crea una variable nota con el valor 13.",
      "Utiliza if para comprobar si nota es mayor o igual a 18.",
      "Utiliza elif para comprobar si nota es mayor o igual a 15.",
      "Agrega otro elif para comprobar si nota es mayor o igual a 11.",
      "Utiliza else para los demás resultados.",
      "Muestra el mensaje correspondiente.",
      "Ejecuta el programa."
    ],
    hints: [
      "Comienza comprobando la nota más alta.",
      "Utiliza >= para comparar.",
      "Puedes combinar if, elif y else.",
      "La nota inicial es 13."
    ],
    allowedCategories: ["datos", "variables", "decisiones"],
    initialBlocks: null,
    expectedBehavior: "Debe mostrarse: Aprobado."
  },

  {
    id: 4,
    topicId: 30,
    levelId: 2,
    number: 4,
    title: "Tabla de multiplicar",
    objective: "Construir un programa que genere una tabla utilizando ciclos y operaciones.",
    statement: "Crea un programa que muestre la tabla de multiplicar del número 4, desde 4 x 1 hasta 4 x 10.",
    instructions: [
      "Crea una variable llamada numero con el valor 4.",
      "Utiliza un ciclo for para recorrer los números del 1 al 10.",
      "Multiplica numero por el valor actual del ciclo.",
      "Muestra cada multiplicación y su resultado.",
      "Ejecuta el programa."
    ],
    hints: [
      "Utiliza range(1, 11).",
      "La variable numero contiene el valor 4.",
      "Multiplica numero por el valor del ciclo.",
      "Puedes utilizar print() para mostrar cada operación."
    ],
    allowedCategories: ["datos", "variables", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "Debe mostrar las diez operaciones de la tabla del 4, desde 4 x 1 = 4 hasta 4 x 10 = 40."
  },

  {
    id: 5,
    topicId: 30,
    levelId: 3,
    number: 5,
    title: "Registro de actividades",
    objective: "Construir un programa que almacene y recorra una lista de actividades.",
    statement: "Crea una lista con las actividades Leer, Dibujar, Programar y Jugar. Muestra todas las actividades y después muestra cuántas actividades hay registradas.",
    instructions: [
      "Crea una lista llamada actividades.",
      "Agrega los cuatro textos indicados.",
      "Utiliza un ciclo for para recorrer la lista.",
      "Muestra cada actividad.",
      "Utiliza len() para contar los elementos.",
      "Muestra la cantidad de actividades."
    ],
    hints: [
      "Una lista se crea utilizando corchetes.",
      "Los textos deben estar entre comillas.",
      "Utiliza for actividad in actividades.",
      "len(actividades) permite contar los elementos."
    ],
    allowedCategories: ["datos", "listas", "repeticiones"],
    initialBlocks: null,
    expectedBehavior: "Deben mostrarse las cuatro actividades y la cantidad total debe ser 4."
  },

  {
    id: 6,
    topicId: 30,
    levelId: 3,
    number: 6,
    title: "Analizador de calificaciones",
    objective: "Construir un programa que calcule resultados y clasifique elementos de una lista.",
    statement: "Crea una lista de notas [12, 18, 15, 9, 16]. Calcula el promedio y cuenta cuántas notas son mayores o iguales a 11. Muestra ambos resultados.",
    instructions: [
      "Crea una lista llamada notas con los valores indicados.",
      "Calcula la suma de las notas.",
      "Calcula la cantidad de notas.",
      "Divide la suma entre la cantidad para obtener el promedio.",
      "Crea un contador de notas aprobatorias.",
      "Recorre la lista con for.",
      "Comprueba si cada nota es mayor o igual a 11.",
      "Aumenta el contador cuando la condición se cumpla.",
      "Muestra el promedio y la cantidad de aprobados."
    ],
    hints: [
      "Utiliza sum(notas) para calcular la suma.",
      "Utiliza len(notas) para conocer la cantidad.",
      "El promedio es sum(notas) / len(notas).",
      "Inicializa el contador en 0.",
      "Comprueba cada nota con nota >= 11."
    ],
    allowedCategories: ["datos", "listas", "decisiones", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "El promedio debe ser 14.0 y la cantidad de notas mayores o iguales a 11 debe ser 4."
  },

  {
    id: 7,
    topicId: 30,
    levelId: 4,
    number: 7,
    title: "Ficha digital de estudiante",
    objective: "Construir un programa que almacene y presente información utilizando diccionarios.",
    statement: "Crea un diccionario con los datos de un estudiante: nombre Pedro, edad 12, ciudad Arequipa y curso Python. Modifica la edad a 13 y muestra todos los datos recorriendo el diccionario.",
    instructions: [
      "Crea un diccionario llamado estudiante.",
      "Agrega las claves nombre, edad, ciudad y curso.",
      "Asigna los valores indicados.",
      "Modifica la edad a 13.",
      "Recorre el diccionario con un ciclo for.",
      "Muestra cada clave y su valor."
    ],
    hints: [
      "Utiliza llaves para crear el diccionario.",
      "Cada dato debe tener una clave.",
      "Modifica la edad con estudiante[\"edad\"] = 13.",
      "Utiliza for clave in estudiante para recorrerlo.",
      "Consulta el valor con estudiante[clave]."
    ],
    allowedCategories: ["datos", "diccionarios", "repeticiones"],
    initialBlocks: null,
    expectedBehavior: "Deben mostrarse nombre: Pedro, edad: 13, ciudad: Arequipa y curso: Python."
  },

  {
    id: 8,
    topicId: 30,
    levelId: 4,
    number: 8,
    title: "Mini inventario",
    objective: "Construir un programa que administre productos mediante un diccionario.",
    statement: "Crea un diccionario de inventario con tres productos: Lápiz con cantidad 10, Cuaderno con cantidad 5 y Borrador con cantidad 8. Agrega 3 unidades a los lápices, elimina el borrador y muestra los productos restantes.",
    instructions: [
      "Crea un diccionario llamado inventario.",
      "Agrega Lápiz con cantidad 10.",
      "Agrega Cuaderno con cantidad 5.",
      "Agrega Borrador con cantidad 8.",
      "Aumenta la cantidad de Lápiz en 3.",
      "Elimina la clave Borrador utilizando pop().",
      "Recorre el diccionario.",
      "Muestra el nombre de cada producto y su cantidad."
    ],
    hints: [
      "Las claves pueden ser nombres de productos.",
      "Los valores pueden ser cantidades numéricas.",
      "Para aumentar los lápices utiliza inventario[\"Lápiz\"] = inventario[\"Lápiz\"] + 3.",
      "Utiliza inventario.pop(\"Borrador\") para eliminarlo.",
      "Recorre las claves y consulta sus valores."
    ],
    allowedCategories: ["datos", "diccionarios", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "Deben quedar Lápiz con cantidad 13 y Cuaderno con cantidad 5. Borrador ya no debe aparecer."
  },

  {
    id: 9,
    topicId: 30,
    levelId: 5,
    number: 9,
    title: "Sistema de evaluación",
    objective: "Integrar funciones, listas, condiciones y cálculos en un programa organizado.",
    statement: "Construye un programa que analice las notas [15, 18, 10, 16]. Crea una función para calcular el promedio y otra para contar las notas aprobatorias, considerando aprobada una nota mayor o igual a 11. Muestra el promedio, la cantidad de aprobados y un mensaje final.",
    instructions: [
      "Crea una lista llamada notas con los cuatro valores indicados.",
      "Define calcular_promedio para recibir una lista y devolver su promedio.",
      "Define contar_aprobados para recibir una lista.",
      "Dentro de contar_aprobados utiliza un contador.",
      "Recorre las notas con un ciclo for.",
      "Cuenta las notas mayores o iguales a 11.",
      "Devuelve la cantidad de aprobados.",
      "Llama a las dos funciones.",
      "Muestra el promedio y la cantidad de aprobados.",
      "Muestra Evaluación completada al finalizar."
    ],
    hints: [
      "El promedio se calcula con sum(notas) / len(notas).",
      "Utiliza return para devolver el promedio.",
      "La segunda función necesita un contador inicializado en 0.",
      "Comprueba cada nota con nota >= 11.",
      "Devuelve el contador al terminar el recorrido.",
      "Llama a ambas funciones desde el programa principal."
    ],
    allowedCategories: ["datos", "listas", "funciones", "decisiones", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "El promedio debe ser 14.75, la cantidad de aprobados debe ser 3 y debe mostrarse Evaluación completada."
  },

  {
    id: 10,
    topicId: 30,
    levelId: 5,
    number: 10,
    title: "Proyecto final: sistema de estudiantes",
    objective: "Desarrollar un programa integrador que organice datos, procese información y genere resultados mediante funciones.",
    statement: "Construye un pequeño sistema que administre tres estudiantes. Cada estudiante debe tener nombre y una lista de notas. Utiliza funciones para calcular el promedio de cada estudiante y clasificar su resultado. El sistema debe mostrar el nombre, el promedio y la clasificación de cada estudiante.",
    instructions: [
      "Crea una lista llamada estudiantes.",
      "Agrega un diccionario para Ana con notas [16, 18, 14].",
      "Agrega un diccionario para Luis con notas [10, 12, 9].",
      "Agrega un diccionario para Marta con notas [18, 17, 19].",
      "Cada diccionario debe contener las claves nombre y notas.",
      "Define una función calcular_promedio que reciba una lista de notas y devuelva su promedio.",
      "Define una función clasificar que reciba un promedio.",
      "Si el promedio es mayor o igual a 11, devuelve Aprobado.",
      "En caso contrario, devuelve Necesita practicar.",
      "Recorre la lista estudiantes con un ciclo for.",
      "Para cada estudiante calcula su promedio.",
      "Utiliza la función clasificar para obtener su resultado.",
      "Muestra el nombre, el promedio y la clasificación.",
      "Ejecuta el programa completo."
    ],
    hints: [
      "La lista estudiantes debe contener tres diccionarios.",
      "Consulta el nombre con estudiante[\"nombre\"].",
      "Consulta las notas con estudiante[\"notas\"].",
      "calcular_promedio debe utilizar sum() y len().",
      "clasificar debe utilizar if y else.",
      "Recorre los estudiantes con for estudiante in estudiantes.",
      "Llama a las dos funciones dentro del recorrido.",
      "Muestra los tres resultados de cada estudiante."
    ],
    allowedCategories: ["datos", "listas", "diccionarios", "funciones", "decisiones", "repeticiones", "matematicas"],
    initialBlocks: null,
    expectedBehavior: "Ana debe obtener 16.0 y Aprobado. Luis debe obtener aproximadamente 10.33 y Necesita practicar. Marta debe obtener 18.0 y Aprobado. El programa debe presentar los tres informes."
  }

);