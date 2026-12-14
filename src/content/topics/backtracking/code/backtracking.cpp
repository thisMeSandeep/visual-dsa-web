// Backtracking: choose, explore, undo. One path grows and shrinks as the search goes.
#include <algorithm>
#include <cstdlib>
#include <string>
#include <vector>
using namespace std;

using Letters = vector<string>;
using Numbers = vector<int>;

// Every subset. Only items after the last one can come next, so none is made twice.
void subsetsFrom(const Letters& items, size_t from, Letters& path, vector<Letters>& answers) {
    answers.push_back(path); // @line sub-save
    for (size_t i = from; i < items.size(); i++) {
        path.push_back(items[i]); // @line sub-choose
        subsetsFrom(items, i + 1, path, answers); // @line sub-explore
        path.pop_back(); // @line sub-undo
    }
}

vector<Letters> subsets(const Letters& items) {
    vector<Letters> answers;
    Letters path;
    subsetsFrom(items, 0, path, answers);
    return answers; // @line sub-done
}

// Every order. Any item not in the path can come next; a full path is an answer.
void ordersFrom(const Letters& items, Letters& path, vector<Letters>& answers) {
    if (path.size() == items.size()) {
        answers.push_back(path); // @line perm-save
        return;
    }
    for (const string& item : items) {
        if (find(path.begin(), path.end(), item) != path.end()) continue;
        path.push_back(item); // @line perm-choose
        ordersFrom(items, path, answers);
        path.pop_back(); // @line perm-undo
    }
}

vector<Letters> permutations(const Letters& items) {
    vector<Letters> answers; // @line perm-start
    Letters path; // @line perm-start
    ordersFrom(items, path, answers);
    return answers; // @line perm-done
}

// Numbers that add up to target, each used once. Too big a number ends the loop.
void sumsFrom(const Numbers& sorted, size_t from, int left, Numbers& path, vector<Numbers>& answers) {
    if (left == 0) {
        answers.push_back(path); // @line sum-save
        return;
    }
    for (size_t i = from; i < sorted.size(); i++) {
        if (sorted[i] > left) break; // @line sum-cut
        path.push_back(sorted[i]); // @line sum-choose
        sumsFrom(sorted, i + 1, left - sorted[i], path, answers);
        path.pop_back(); // @line sum-undo
    }
}

vector<Numbers> combinationSum(Numbers numbers, int target) {
    sort(numbers.begin(), numbers.end()); // @line sum-start
    vector<Numbers> answers; // @line sum-start
    Numbers path; // @line sum-start
    sumsFrom(numbers, 0, target, path, answers);
    return answers; // @line sum-done
}

// One queen per row, none attacking another. Stops at the first answer.
bool isSafe(const Numbers& queens, int row, int col) {
    for (int r = 0; r < row; r++) {
        if (queens[r] == col || abs(queens[r] - col) == row - r) return false;
    }
    return true;
}

bool explore(Numbers& queens, int row, int n) {
    if (row == n) return true; // @line queen-done
    for (int col = 0; col < n; col++) {
        if (!isSafe(queens, row, col)) continue; // @line queen-safe
        queens.push_back(col); // @line queen-place
        if (explore(queens, row + 1, n)) return true;
        queens.pop_back(); // @line queen-undo
    }
    return false; // @line queen-none
}

// Empty when there's no way to place them.
Numbers placeQueens(int n) {
    Numbers queens; // the column of the queen in each row // @line queen-start
    explore(queens, 0, n);
    return queens;
}
