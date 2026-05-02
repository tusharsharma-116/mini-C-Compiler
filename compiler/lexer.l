%{
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "ast.h"
#include "parser.tab.h"

int yylineno_count = 1;

void count() {
    for (int i = 0; yytext[i] != '\0'; i++)
        if (yytext[i] == '\n')
            yylineno_count++;
}
%}

%option noyywrap

%%

"//".*                  { /* Ignore single line comments */ }
"/*"([^*]|\*+[^*/])*\*+"/" { count(); /* Ignore multi-line comments */ }

"int"       { add_token("KEYWORD", yytext, yylineno_count); return INT; }
"float"     { add_token("KEYWORD", yytext, yylineno_count); return FLOAT; }
"if"        { add_token("KEYWORD", yytext, yylineno_count); return IF; }
"else"      { add_token("KEYWORD", yytext, yylineno_count); return ELSE; }
"while"     { add_token("KEYWORD", yytext, yylineno_count); return WHILE; }
"return"    { add_token("KEYWORD", yytext, yylineno_count); return RETURN; }

[a-zA-Z_][a-zA-Z0-9_]* { 
    add_token("IDENTIFIER", yytext, yylineno_count); 
    yylval.str = strdup(yytext);
    return IDENTIFIER; 
}

[0-9]+(\.[0-9]+)? { 
    add_token("NUMBER", yytext, yylineno_count); 
    yylval.str = strdup(yytext);
    return NUMBER; 
}

"="         { add_token("OPERATOR", yytext, yylineno_count); return ASSIGN; }
"+"         { add_token("OPERATOR", yytext, yylineno_count); return PLUS; }
"-"         { add_token("OPERATOR", yytext, yylineno_count); return MINUS; }
"*"         { add_token("OPERATOR", yytext, yylineno_count); return MUL; }
"/"         { add_token("OPERATOR", yytext, yylineno_count); return DIV; }
"=="        { add_token("OPERATOR", yytext, yylineno_count); return EQ; }
"!="        { add_token("OPERATOR", yytext, yylineno_count); return NEQ; }
"<"         { add_token("OPERATOR", yytext, yylineno_count); return LT; }
">"         { add_token("OPERATOR", yytext, yylineno_count); return GT; }
"<="        { add_token("OPERATOR", yytext, yylineno_count); return LE; }
">="        { add_token("OPERATOR", yytext, yylineno_count); return GE; }

";"         { add_token("PUNCTUATION", yytext, yylineno_count); return SEMICOLON; }
","         { add_token("PUNCTUATION", yytext, yylineno_count); return COMMA; }
"("         { add_token("PUNCTUATION", yytext, yylineno_count); return LPAREN; }
")"         { add_token("PUNCTUATION", yytext, yylineno_count); return RPAREN; }
"{"         { add_token("PUNCTUATION", yytext, yylineno_count); return LBRACE; }
"}"         { add_token("PUNCTUATION", yytext, yylineno_count); return RBRACE; }

[ \t\r]+    { /* ignore whitespace */ }
\n          { yylineno_count++; }

.           { 
    char msg[128];
    sprintf(msg, "Unknown character: %s", yytext);
    add_error(yylineno_count, msg);
}

%%
