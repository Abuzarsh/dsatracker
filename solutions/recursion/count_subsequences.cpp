#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int countWays(int n) { return n == 0 ? 1 : 2 * countWays(n - 1); }

int main() {
    vector<int> a{1, 3, 5, 7};
    int n = a.size();
    // Include or skip each position. Includes the empty subsequence.
    cout << countWays(n);
    return 0;
}
