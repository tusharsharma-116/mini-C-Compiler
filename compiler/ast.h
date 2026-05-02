#ifndef AST_H
#define AST_H

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Token representation for Lexical Phase
typedef struct {
    char type[32];
    char value[128];
    int line;
} Token;

extern Token tokens[10000];
extern int token_count;
void add_token(const char* type, const char* value, int line);

// Symbol Table
typedef struct {
    char name[64];
    char type[32]; // "int", "float", "function"
    int scope;
    int line_declared;
} Symbol;

extern Symbol sym_table[1000];
extern int sym_count;
void add_symbol(const char* name, const char* type, int scope, int line);
int check_symbol(const char* name, int scope);

// Three Address Code (TAC)
typedef struct {
    char op[16];
    char arg1[32];
    char arg2[32];
    char result[32];
} TAC;

extern TAC tac_list[1000];
extern int tac_count;
void add_tac(const char* op, const char* arg1, const char* arg2, const char* result);

// Errors
typedef struct {
    int line;
    char message[256];
} CompilerError;

extern CompilerError error_list[100];
extern int error_count;
void add_error(int line, const char* msg);

// AST Node
typedef enum {
    NODE_PROGRAM,
    NODE_FUNC_DECL,
    NODE_VAR_DECL,
    NODE_ASSIGN,
    NODE_BINOP,
    NODE_IF,
    NODE_WHILE,
    NODE_IDENTIFIER,
    NODE_NUMBER,
    NODE_BLOCK,
    NODE_RETURN,
    NODE_PRINT // just a basic print stmt for testing
} NodeType;

typedef struct ASTNode {
    NodeType type;
    char value[128]; // e.g., identifier name, operator, or number value
    struct ASTNode* left;
    struct ASTNode* right;
    struct ASTNode* condition;
    struct ASTNode* body;
    struct ASTNode* next; // for lists of statements
    int line;
} ASTNode;

ASTNode* create_node(NodeType type, const char* value, int line);
void print_ast_json(ASTNode* root, int depth);

#endif
