a=open('a.html').read();b=open('b.js').read();m=open('models.js').read()+'\n'+open('scenery.js').read()+'\n'+open('voices.js').read()
open('../index.html','w').write(a+'<script>\n'+m+'\n</script>\n<script>\n'+b+'\n</script>\n</body>\n</html>\n')
