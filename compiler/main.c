#include <stdio.h>
#include <stdlib.h>
#include "ast.h"

extern FILE* yyin;
extern int yyparse();
extern ASTNode* root;

void print_json() {
    printf("{\n");
    
    // Print Tokens
    printf("  \"tokens\": [\n");
    for (int i = 0; i < token_count; i++) {
        printf("    {\"type\": \"%s\", \"value\": \"%s\", \"line\": %d}%s\n", 
            tokens[i].type, tokens[i].value, tokens[i].line, 
            (i == token_count - 1) ? "" : ",");
    }
    printf("  ],\n");

    // Print Symbol Table
    printf("  \"symbol_table\": [\n");
    for (int i = 0; i < sym_count; i++) {
        printf("    {\"name\": \"%s\", \"type\": \"%s\", \"scope\": %d, \"line\": %d}%s\n", 
            sym_table[i].name, sym_table[i].type, sym_table[i].scope, sym_table[i].line_declared,
            (i == sym_count - 1) ? "" : ",");
    }
    printf("  ],\n");

    // Print TAC
    printf("  \"tac\": [\n");
    for (int i = 0; i < tac_count; i++) {
        printf("    {\"op\": \"%s\", \"arg1\": \"%s\", \"arg2\": \"%s\", \"result\": \"%s\"}%s\n", 
            tac_list[i].op, tac_list[i].arg1, tac_list[i].arg2, tac_list[i].result,
            (i == tac_count - 1) ? "" : ",");
    }
    printf("  ],\n");

    // Print Errors
    printf("  \"errors\": [\n");
    for (int i = 0; i < error_count; i++) {
        // Simple escape for error message quotes
        char escaped[512];
        int idx = 0;
        for(int j=0; error_list[i].message[j] && idx < 500; j++) {
            if(error_list[i].message[j] == '"' || error_list[i].message[j] == '\\') {
                escaped[idx++] = '\\';
            }
            escaped[idx++] = error_list[i].message[j];
        }
        escaped[idx] = '\0';
        printf("    {\"line\": %d, \"message\": \"%s\"}%s\n", 
            error_list[i].line, escaped,
            (i == error_count - 1) ? "" : ",");
    }
    printf("  ],\n");

    // Print AST
    printf("  \"ast\": ");
    print_ast_json(root, 1);
    printf("\n}\n");
}

int main(int argc, char** argv) {
    if (argc > 1) {
        FILE* file = fopen(argv[1], "r");
        if (!file) {
            printf("{\"error\": \"Cannot open file %s\"}\n", argv[1]);
            return 1;
        }
        yyin = file;
    }

    yyparse();
    
    // We expect valid JSON output, so don't print anything else to stdout
    print_json();

    return 0;
}
