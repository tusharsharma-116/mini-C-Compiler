#include "ast.h"

Token tokens[10000];
int token_count = 0;

Symbol sym_table[1000];
int sym_count = 0;

TAC tac_list[1000];
int tac_count = 0;

CompilerError error_list[100];
int error_count = 0;

void add_token(const char* type, const char* value, int line) {
    if(token_count < 10000) {
        strcpy(tokens[token_count].type, type);
        strcpy(tokens[token_count].value, value);
        tokens[token_count].line = line;
        token_count++;
    }
}

void add_symbol(const char* name, const char* type, int scope, int line) {
    if(check_symbol(name, scope)) {
        char msg[256];
        sprintf(msg, "Variable '%s' already declared in this scope", name);
        add_error(line, msg);
        return;
    }
    if(sym_count < 1000) {
        strcpy(sym_table[sym_count].name, name);
        strcpy(sym_table[sym_count].type, type);
        sym_table[sym_count].scope = scope;
        sym_table[sym_count].line_declared = line;
        sym_count++;
    }
}

int check_symbol(const char* name, int scope) {
    for(int i = 0; i < sym_count; i++) {
        if(strcmp(sym_table[i].name, name) == 0 && sym_table[i].scope == scope) {
            return 1;
        }
    }
    return 0;
}

void add_tac(const char* op, const char* arg1, const char* arg2, const char* result) {
    if(tac_count < 1000) {
        strcpy(tac_list[tac_count].op, op ? op : "");
        strcpy(tac_list[tac_count].arg1, arg1 ? arg1 : "");
        strcpy(tac_list[tac_count].arg2, arg2 ? arg2 : "");
        strcpy(tac_list[tac_count].result, result ? result : "");
        tac_count++;
    }
}

void add_error(int line, const char* msg) {
    if(error_count < 100) {
        error_list[error_count].line = line;
        strcpy(error_list[error_count].message, msg);
        error_count++;
    }
}

ASTNode* create_node(NodeType type, const char* value, int line) {
    ASTNode* node = (ASTNode*)malloc(sizeof(ASTNode));
    node->type = type;
    if(value) strcpy(node->value, value);
    else node->value[0] = '\0';
    node->left = NULL;
    node->right = NULL;
    node->condition = NULL;
    node->body = NULL;
    node->next = NULL;
    node->line = line;
    return node;
}

void print_ast_json(ASTNode* node, int depth) {
    if(!node) {
        printf("null");
        return;
    }
    printf("{\n");
    for(int i=0; i<=depth; i++) printf("  ");
    printf("\"type\": \"%d\",\n", node->type);
    
    for(int i=0; i<=depth; i++) printf("  ");
    // Escape value string simple
    char escaped[256];
    int idx = 0;
    for(int j=0; node->value[j] && idx < 250; j++) {
        if(node->value[j] == '"' || node->value[j] == '\\') {
            escaped[idx++] = '\\';
        }
        escaped[idx++] = node->value[j];
    }
    escaped[idx] = '\0';

    printf("\"name\": \"%s\"", escaped);

    if(node->left || node->right || node->condition || node->body || node->next) {
        printf(",\n");
        for(int i=0; i<=depth; i++) printf("  ");
        printf("\"children\": [\n");
        int first = 1;

        if(node->condition) {
            if(!first) printf(",\n");
            for(int i=0; i<=depth+1; i++) printf("  ");
            printf("{\"name\":\"Condition\", \"children\": [");
            print_ast_json(node->condition, depth + 3);
            printf("]}");
            first = 0;
        }
        if(node->left) {
            if(!first) printf(",\n");
            for(int i=0; i<=depth+1; i++) printf("  ");
            print_ast_json(node->left, depth + 2);
            first = 0;
        }
        if(node->right) {
            if(!first) printf(",\n");
            for(int i=0; i<=depth+1; i++) printf("  ");
            print_ast_json(node->right, depth + 2);
            first = 0;
        }
        if(node->body) {
            if(!first) printf(",\n");
            for(int i=0; i<=depth+1; i++) printf("  ");
            printf("{\"name\":\"Body\", \"children\": [");
            print_ast_json(node->body, depth + 3);
            printf("]}");
            first = 0;
        }
        if(node->next) {
            if(!first) printf(",\n");
            for(int i=0; i<=depth+1; i++) printf("  ");
            print_ast_json(node->next, depth + 2);
            first = 0;
        }

        printf("\n");
        for(int i=0; i<=depth; i++) printf("  ");
        printf("]");
    }
    
    printf("\n");
    for(int i=0; i<depth; i++) printf("  ");
    printf("}");
}
