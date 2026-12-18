#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a{1, 3, 5, 7};
    int n = a.size();
    int target = 5, index = -1;
    for (int i = 0; i < n; ++i) {
        if (a[i] == target) { index = i; break; }
    }
    cout << index;
    return 0;
}
