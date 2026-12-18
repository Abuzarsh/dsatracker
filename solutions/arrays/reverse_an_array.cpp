#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> a{1, 3, 5, 7};
    reverse(a.begin(), a.end());
    for (int x : a) cout << x << " ";
    return 0;
}
