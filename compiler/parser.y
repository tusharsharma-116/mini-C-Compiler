%{
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "ast.h"

extern int yylex();
extern int yylineno_count;
void yyerror(const char *s);

ASTNode* root = NULL;
int temp_var_count = 0;
int label_count = 0;
int current_scope = 0; // 0 for global, 1+ for local

char* new_temp() {
    char* temp = (char*)malloc(16);
    sprintf(temp, "t%d", temp_var_count++);
    return temp;
}

char* new_label() {
    char* lbl = (char*)malloc(16);
    sprintf(lbl, "L%d", label_count++);
    return lbl;
}

void check_var_declared(const char* name, int line) {
    int found = 0;
    for(int s = current_scope; s >= 0; s--) {
        if(check_symbol(name, s)) {
            found = 1;
            break;
        }
    }
    if(!found) {
        char msg[256];
        sprintf(msg, "Undeclared variable '%s'", name);
        add_error(line, msg);
    }
}

%}

%union {
    char* str;
    struct ASTNode* node;
}

%token <str> IDENTIFIER NUMBER
%token INT FLOAT IF ELSE WHILE RETURN
%token ASSIGN PLUS MINUS MUL DIV EQ NEQ LT GT LE GE
%token SEMICOLON COMMA LPAREN RPAREN LBRACE RBRACE

%type <node> program statement_list statement expr term factor condition block
%type <node> var_decl assign_stmt if_stmt while_stmt return_stmt func_decl
%type <node> param_list param arg_list type

%left PLUS MINUS
%left MUL DIV
%nonassoc EQ NEQ LT GT LE GE

%%

program:
    statement_list { root = $1; }
    | /* empty */ { root = NULL; }
    ;

statement_list:
    statement statement_list {
        if ($1) {
            $1->next = $2;
            $$ = $1;
        } else {
            $$ = $2;
        }
    }
    | statement { $$ = $1; }
    ;

statement:
    var_decl SEMICOLON { $$ = $1; }
    | assign_stmt SEMICOLON { $$ = $1; }
    | if_stmt { $$ = $1; }
    | while_stmt { $$ = $1; }
    | return_stmt SEMICOLON { $$ = $1; }
    | func_decl { $$ = $1; }
    | expr SEMICOLON { $$ = $1; }
    | block { $$ = $1; }
    ;

block:
    LBRACE { current_scope++; } statement_list RBRACE {
        $$ = create_node(NODE_BLOCK, "Block", yylineno_count);
        $$->body = $3;
        current_scope--;
    }
    | LBRACE RBRACE { $$ = create_node(NODE_BLOCK, "EmptyBlock", yylineno_count); }
    ;

type:
    INT { $$ = create_node(NODE_IDENTIFIER, "int", yylineno_count); }
    | FLOAT { $$ = create_node(NODE_IDENTIFIER, "float", yylineno_count); }
    ;

var_decl:
    type IDENTIFIER {
        $$ = create_node(NODE_VAR_DECL, $2, yylineno_count);
        $$->left = $1;
        add_symbol($2, $1->value, current_scope, yylineno_count);
    }
    | type IDENTIFIER ASSIGN expr {
        $$ = create_node(NODE_VAR_DECL, $2, yylineno_count);
        $$->left = $1;
        $$->right = $4;
        add_symbol($2, $1->value, current_scope, yylineno_count);
        add_tac("=", $4->value, "", $2);
    }
    ;

assign_stmt:
    IDENTIFIER ASSIGN expr {
        check_var_declared($1, yylineno_count);
        $$ = create_node(NODE_ASSIGN, "=", yylineno_count);
        $$->left = create_node(NODE_IDENTIFIER, $1, yylineno_count);
        $$->right = $3;
        add_tac("=", $3->value, "", $1);
    }
    ;

if_stmt:
    IF LPAREN condition RPAREN block {
        $$ = create_node(NODE_IF, "If", yylineno_count);
        $$->condition = $3;
        $$->body = $5;
    }
    | IF LPAREN condition RPAREN block ELSE block {
        $$ = create_node(NODE_IF, "IfElse", yylineno_count);
        $$->condition = $3;
        $$->left = $5; // if body
        $$->right = $7; // else body
    }
    ;

while_stmt:
    WHILE LPAREN condition RPAREN block {
        $$ = create_node(NODE_WHILE, "While", yylineno_count);
        $$->condition = $3;
        $$->body = $5;
    }
    ;

return_stmt:
    RETURN expr {
        $$ = create_node(NODE_RETURN, "return", yylineno_count);
        $$->left = $2;
        add_tac("ret", $2->value, "", "");
    }
    | RETURN {
        $$ = create_node(NODE_RETURN, "return", yylineno_count);
        add_tac("ret", "", "", "");
    }
    ;

func_decl:
    type IDENTIFIER LPAREN { current_scope++; add_symbol($2, "function", 0, yylineno_count); } param_list RPAREN LBRACE statement_list RBRACE {
        $$ = create_node(NODE_FUNC_DECL, $2, yylineno_count);
        $$->left = $1; // type
        $$->right = $5; // params
        $$->body = $8; // body
        add_tac("func", $2, "", "");
        current_scope--;
    }
    | type IDENTIFIER LPAREN RPAREN LBRACE { current_scope++; add_symbol($2, "function", 0, yylineno_count); } statement_list RBRACE {
        $$ = create_node(NODE_FUNC_DECL, $2, yylineno_count);
        $$->left = $1;
        $$->body = $7;
        add_tac("func", $2, "", "");
        current_scope--;
    }
    ;

param_list:
    param { $$ = $1; }
    | param COMMA param_list { $1->next = $3; $$ = $1; }
    ;

param:
    type IDENTIFIER {
        $$ = create_node(NODE_VAR_DECL, $2, yylineno_count);
        $$->left = $1;
        add_symbol($2, $1->value, current_scope, yylineno_count);
    }
    ;

condition:
    expr EQ expr { 
        $$ = create_node(NODE_BINOP, "==", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("==", $1->value, $3->value, t);
    }
    | expr NEQ expr { 
        $$ = create_node(NODE_BINOP, "!=", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("!=", $1->value, $3->value, t);
    }
    | expr LT expr { 
        $$ = create_node(NODE_BINOP, "<", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("<", $1->value, $3->value, t);
    }
    | expr GT expr { 
        $$ = create_node(NODE_BINOP, ">", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac(">", $1->value, $3->value, t);
    }
    | expr LE expr { 
        $$ = create_node(NODE_BINOP, "<=", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("<=", $1->value, $3->value, t);
    }
    | expr GE expr { 
        $$ = create_node(NODE_BINOP, ">=", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac(">=", $1->value, $3->value, t);
    }
    | expr { $$ = $1; }
    ;

expr:
    expr PLUS term { 
        $$ = create_node(NODE_BINOP, "+", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("+", $1->value, $3->value, t);
    }
    | expr MINUS term { 
        $$ = create_node(NODE_BINOP, "-", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("-", $1->value, $3->value, t);
    }
    | term { $$ = $1; }
    ;

term:
    term MUL factor { 
        $$ = create_node(NODE_BINOP, "*", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("*", $1->value, $3->value, t);
    }
    | term DIV factor { 
        $$ = create_node(NODE_BINOP, "/", yylineno_count); $$->left = $1; $$->right = $3; 
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("/", $1->value, $3->value, t);
    }
    | factor { $$ = $1; }
    ;

factor:
    IDENTIFIER { 
        check_var_declared($1, yylineno_count);
        $$ = create_node(NODE_IDENTIFIER, $1, yylineno_count); 
    }
    | NUMBER { $$ = create_node(NODE_NUMBER, $1, yylineno_count); }
    | LPAREN expr RPAREN { $$ = $2; }
    | IDENTIFIER LPAREN arg_list RPAREN {
        $$ = create_node(NODE_IDENTIFIER, "Call", yylineno_count);
        $$->left = create_node(NODE_IDENTIFIER, $1, yylineno_count);
        $$->right = $3;
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("call", $1, "", t);
    }
    | IDENTIFIER LPAREN RPAREN {
        $$ = create_node(NODE_IDENTIFIER, "Call", yylineno_count);
        $$->left = create_node(NODE_IDENTIFIER, $1, yylineno_count);
        char* t = new_temp(); strcpy($$->value, t);
        add_tac("call", $1, "", t);
    }
    ;

arg_list:
    expr { $$ = $1; add_tac("param", $1->value, "", ""); }
    | expr COMMA arg_list { $1->next = $3; $$ = $1; add_tac("param", $1->value, "", ""); }
    ;

%%

void yyerror(const char *s) {
    char msg[256];
    sprintf(msg, "Syntax error: %s", s);
    add_error(yylineno_count, msg);
}
